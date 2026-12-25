import type { Model } from "mongoose";
import { SongModel } from "../../presistence/mongoose/models/song.model";
import { AlbumModel } from "../../presistence/mongoose/models/album.model";
import { ArtistModel } from "../../presistence/mongoose/models/artist.model";
import { ISearchService } from "../../../domain/services/search.service";
import { SearchResult } from "../../../domain/entities/search.entity";
import { literalSearchPattern } from "../../utils/literalSearchPattern";

export class SearchResponseService implements ISearchService {
    async unifiedSearch(query: string): Promise<SearchResult> {
        const term = query.trim();
        if (!term) return { topResult: null, songs: [], albums: [], artists: [] };

        const [songs, albums, artists] = await Promise.all([
            this.search<SearchResult["songs"][number]>(SongModel, term, ["title", "artistName", "tags", "genre", "description"], 5, { status: true }),
            this.search<SearchResult["albums"][number]>(AlbumModel, term, ["title", "artistName", "songTitles", "description"], 10, { isActive: true }),
            this.search<SearchResult["artists"][number]>(ArtistModel, term, ["name", "bio"], 10, { status: true }),
        ]);

        return { topResult: songs[0] ?? null, songs, albums, artists };
    }

    private async search<T>(
        model: Pick<Model<unknown>, "collection" | "aggregate">,
        query: string,
        paths: string[],
        limit: number,
        visible: Record<string, boolean>
    ): Promise<T[]> {
        const index = model.collection.name;
        const literal = query.replace(/[\\*?]/g, "\\$&");
        const should = paths.flatMap(path => [
            { autocomplete: { query, path, tokenOrder: "any", fuzzy: { maxEdits: 1, prefixLength: 2 } } },
            { wildcard: { query: `*${literal}*`, path, allowAnalyzedField: true } }
        ]);

        try {
            const hits = await model.aggregate<T>([
                { $search: { index, compound: { should, minimumShouldMatch: 1 } } },
                { $match: visible },
                { $limit: limit },
                { $addFields: { score: { $meta: "searchScore" } } }
            ]).option({ maxTimeMS: 3000 }).exec();
            if (hits.length) return hits;
        } catch (error) {
            console.warn(`Atlas Search unavailable for ${index}, using literal search`,
                error instanceof Error ? error.name : "unknown error");
        }

        // A missing or rebuilding Atlas index can return zero hits without throwing.
        const pattern = literalSearchPattern(query);
        return model.aggregate<T>([
            { $match: { ...visible, $or: paths.map(path => ({ [path]: pattern })) } },
            { $limit: limit }
        ]).option({ maxTimeMS: 3000 }).exec();
    }
}
