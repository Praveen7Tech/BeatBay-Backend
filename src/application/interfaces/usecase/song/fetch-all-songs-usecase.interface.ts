import { PaginatedResponseDTO, SongListDTO } from "../../../dto/song/song.dto";

export interface IFetchAllSongsUsecase {
    execute(page: number, limit: number, query?: string, id?: string): Promise<PaginatedResponseDTO<SongListDTO>>;
}