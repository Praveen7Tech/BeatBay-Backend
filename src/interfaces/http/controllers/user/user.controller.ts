import { NextFunction, Request, Response } from "express"
import { StatusCode } from "../../../../common/constants/status.enum"
import { MESSAGES } from "../../../../common/constants/constants.message"
import { AuthRequest } from "../../../middleware/auth/authMiddleware"
import { ChangePasswordRequestDTO, EditProfileRequestDTO } from "../../../../application/dto/profile/profile.dto"
import { ChangePasswordSchema, EditProfileSchema } from "../../validators/profile/profile.validators"
import cloudinary from "../../../../infrastructure/config/cloudinary"
import { uploadOptionsType } from "../../../../infrastructure/config/cloudinary"
import { IGetUserByIdUseCase } from "../../../../application/interfaces/usecase/user-features/get-userbyid-usecase.interface"
import { IEditProfileUseCase } from "../../../../application/interfaces/usecase/user-features/edit-profile-usecase.interface"
import { IChangePasswordUsecase } from "../../../../application/interfaces/usecase/user-features/change-password-usecase.interface"
import { IFetchSongsUsecase } from "../../../../application/interfaces/usecase/song/fetch-songs-usecase.interface"
import { IFetchAlbumsUsecase } from "../../../../application/interfaces/usecase/album/fetch-albums-usecase.interface"
import { ISongDetailsUseCase } from "../../../../application/interfaces/usecase/song/song-details-usecaase.interface"
import { IAlbumDetailsUseCase } from "../../../../application/interfaces/usecase/album/album-details-usecase.interface"
import { IArtistDetailsUseCase } from "../../../../application/interfaces/usecase/artist-features/artist-details-usecase.interface"
import { ICheckFollowStatusUseCase } from "../../../../application/interfaces/usecase/following/check-follow-status-usecase.interface"
import { IFollowingHandleUseCase } from "../../../../application/interfaces/usecase/following/following-handle-usecase.interface"
import { IGetFollowingListUseCase } from "../../../../application/interfaces/usecase/following/getfollowing-list-usecase.interface"
import { IGetProfileFollowersPreviewUseCase } from "../../../../application/interfaces/usecase/following/get-profile-followers-prview-usecase.interface"
import { ICreatePlayListUseCase } from "../../../../application/interfaces/usecase/playlist/create-playlist-usecase.interface"
import { IGetPlayListUseCase } from "../../../../application/interfaces/usecase/playlist/get-playlist-usecase.interface"
import { IAddToPlayListUseCase } from "../../../../application/interfaces/usecase/playlist/add-to-playlist-usecase.interface"
import { ISearchSongsUseCase } from "../../../../application/interfaces/usecase/song/search-songs-usecaseinterface"
import { IEditPlayListUseCase } from "../../../../application/interfaces/usecase/playlist/edit-playlist-usecase.interface"
import { IUserGetSearchDataUseCase } from "../../../../application/interfaces/usecase/search/user-get-search-data-usecase.interface"
import { IGetUserProfileUseCase } from "../../../../application/interfaces/usecase/user-features/get-user-profile-usecase.interface"
import { IGetUserFriendsUseCase } from "../../../../application/interfaces/usecase/user-features/get-user-friends-uscase.interface"
import { IFetchAllSongsUsecase } from "../../../../application/interfaces/usecase/song/fetch-all-songs-usecase.interface"
import { IFetchAllAlbumsUsecase } from "../../../../application/interfaces/usecase/album/fetch-all-albums-usecase.interface"
import { IGetAllPlaylistUseCase } from "../../../../application/interfaces/usecase/playlist/get-all-playlist-usecase.interface"
import { IToggleSongLikeUseCase } from "../../../../application/interfaces/usecase/likes/toggle-song-like-usecase.interface"
import { IUserLikedSongsUseCase } from "../../../../application/interfaces/usecase/favorites/user-likes-songs-usecase.interface"
import { IGetPlayListEditUseCase } from "../../../../application/interfaces/usecase/playlist/get-playlist-edit.usecase.interface"
import { IRemoveFromPlayListUseCase } from "../../../../application/interfaces/usecase/playlist/remove-from-playlist-usecase.interface"
import { IDeletePlayListUseCase } from "../../../../application/interfaces/usecase/playlist/delete-playlist-usecase.interface"
import { IPremiumSubScriptionUsecase } from "../../../../application/interfaces/usecase/premium/subscription-usecase.interface"
import { IUserSubscriptionDataUseCase } from "../../../../application/interfaces/usecase/premium/subscription-data-usecase.interface"
import { IToggleAutoRenewalUseCase } from "../../../../application/interfaces/usecase/premium/toggle-auto-renewal-usecase.interface"
import { ICancelSubscriptionUseCase } from "../../../../application/interfaces/usecase/premium/cancelSubscription-usecase.interface"
import { IGetPaymentHistoryUseCase } from "../../../../application/interfaces/usecase/premium/getPaymentHistory-usecase.interface"
import { ITrachSongPlayUseCase } from "../../../../application/interfaces/usecase/song/trachSongPlays-usecase.interface"
import { IGetPremiumPricesUseCase } from "../../../../application/interfaces/usecase/premium/get-prices-usecase.interface"
import logger from "../../../../infrastructure/utils/logger/logger"
import { IUpgradeSubscriptionUseCase } from "../../../../application/interfaces/usecase/premium/upgrade-subscription-usecase.interface"
import { UploadFile } from "../../../../application/interfaces/usecase/artist-features/edit-profile-usecase.interface"
import { IDeleteNotificationUseCase } from "../../../../application/interfaces/usecase/notifications/delete-notification-usecase.interface"
import { IDeleteAllNotificationsUseCase } from "../../../../application/interfaces/usecase/notifications/delete-all-notifications-usecase.interface"
import { IFetchUserDataUseCase } from "../../../../application/interfaces/usecase/refreshToken/fetchUserData.UseCase.interface"
export class UserController{
    constructor(
        private readonly _editProfileUserUsecase: IEditProfileUseCase,
        private readonly _changePasswordUsecase: IChangePasswordUsecase,
        private readonly _fetchSongsUsecase: IFetchSongsUsecase,
        private readonly _fetchAlbumsUsecase: IFetchAlbumsUsecase,
        private readonly _songDetailsUsecase: ISongDetailsUseCase,
        private readonly _albumDetailsUsecase: IAlbumDetailsUseCase,
        private readonly _artistDetailsUsecase: IArtistDetailsUseCase,
        private readonly _checkFollowStatusUsecase: ICheckFollowStatusUseCase,
        private readonly _followHandleUsecase: IFollowingHandleUseCase,
        private readonly _followingUsecase: IGetFollowingListUseCase,
        private readonly _createPlayListUsecase: ICreatePlayListUseCase,
        private readonly _getPlayListUsecase: IGetPlayListUseCase,
        private readonly _getAllPlayListUsecase: IGetAllPlaylistUseCase,
        private readonly _addToPlayListUsecase: IAddToPlayListUseCase,
        private readonly _remoevFromPlayListUsecase: IRemoveFromPlayListUseCase,
        private readonly _deletePlayListUsecase: IDeletePlayListUseCase,
        private readonly _searchSongsUseCase: ISearchSongsUseCase,
        private readonly _getPlayListEditUsecase: IGetPlayListEditUseCase,
        private readonly _editPlayListUsecase: IEditPlayListUseCase,
        private readonly _getUserDetailsUsecase: IGetUserByIdUseCase,
        private readonly _userSearchDataUsecase: IUserGetSearchDataUseCase,
        private readonly _getUserProfileDetailsUsecase: IGetUserProfileUseCase,
        private readonly _userFriendsListsUseCase: IGetUserFriendsUseCase,
        private readonly _fetchAllSongsUsecase: IFetchAllSongsUsecase,
        private readonly _fetchallAlbumsUsecase: IFetchAllAlbumsUsecase,
        private readonly _followersUsecase: IGetProfileFollowersPreviewUseCase,
        private readonly _toggleSongLikeUsecase: IToggleSongLikeUseCase,
        private readonly _userLikedSongsUsecase: IUserLikedSongsUseCase,
        private readonly _premiumSubScriptionUsecase: IPremiumSubScriptionUsecase,
        private readonly _getUserSubscriptionDataUsecase: IUserSubscriptionDataUseCase,
        private readonly _toggleAutoRenewalUseCase: IToggleAutoRenewalUseCase,
        private readonly _cancelSubscriptionUseCase: ICancelSubscriptionUseCase,
        private readonly _getPaymentHistoryUsecase: IGetPaymentHistoryUseCase,
        private readonly _trackSongPlayUsecase: ITrachSongPlayUseCase,
        private readonly _getPremiumPricesUsecase: IGetPremiumPricesUseCase,
        private readonly _upgradeSubcriptionCheckOutUsecase: IUpgradeSubscriptionUseCase,
        private readonly _deleteNotificationUsecase: IDeleteNotificationUseCase,
        private readonly _deleteAllNotificationUsecase: IDeleteAllNotificationsUseCase,

        private readonly _fetchUserDataUsecase: IFetchUserDataUseCase
    ){}

    editProfile = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return res.status(StatusCode.UNAUTHORIZED).json({ message: MESSAGES.UNAUTHORIZED });
            }

            const dto: EditProfileRequestDTO = EditProfileSchema.parse(req.body);

            const file: UploadFile | undefined = req.file ? {
                buffer: req.file.buffer,
                mimeType: req.file.mimetype
            } : undefined;

            const result = await this._editProfileUserUsecase.execute(userId, dto, file);

            return res.status(StatusCode.OK).json({ 
                user: result, 
                message: MESSAGES.PROFILE_UPDATED 
            });
        } catch (error) {
            next(error);
        }
    }

    changePassword = async(req:AuthRequest, res:Response, next: NextFunction) =>{
        try {
            const userId = req.user?.id
            if(!userId){
                return res.status(StatusCode.UNAUTHORIZED).json({message: MESSAGES.UNAUTHORIZED})
            }

            const dto : ChangePasswordRequestDTO = ChangePasswordSchema.parse(req.body) 
            
            await this._changePasswordUsecase.execute(userId, dto)

            return res.status(StatusCode.OK).json({message: MESSAGES.PASSWORD_UPDATED})
        } catch (error) {
            next(error)
        }
    }

    // Public catalog responses contain display metadata only, never playback URLs.
    publicCatalog = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { type } = req.params;
            const { id, q = "" } = req.query;
            const page = Number(req.query.page ?? 1);
            const limit = Number(req.query.limit ?? 12);
            if ((type !== "songs" && type !== "albums") ||
                (id !== undefined && (typeof id !== "string" || !/^[a-f0-9]{24}$/i.test(id))) ||
                typeof q !== "string" || q.length > 100 ||
                !Number.isInteger(page) || page < 1 || page > 100000 ||
                !Number.isInteger(limit) || limit < 1 || limit > 24) {
                return res.status(StatusCode.BAD_REQUEST).json({ message: "Invalid catalog request" });
            }

            const search = q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            const result = type === "songs"
                ? await this._fetchAllSongsUsecase.execute(page, limit, search, id)
                : await this._fetchallAlbumsUsecase.execute(page, limit, search, { id });
            const docs = result.docs.map(({ id, title, artistName, coverImageUrl }) => ({
                id, title, artistName, coverImageUrl
            }));
            return res.json({ docs, totalPages: result.totalPages });
        } catch (error) {
            next(error);
        }
    }

    fetchSongs = async(req:AuthRequest, res:Response, next: NextFunction) =>{
        try {
            if(!req.user?.id){
                return res.status(StatusCode.UNAUTHORIZED).json({message: MESSAGES.UNAUTHORIZED})
            }
            const response = await this._fetchSongsUsecase.execute()

            return res.status(StatusCode.OK).json(response.songs)
        } catch (error) {
            next(error)
        }
    }

    fetchAlbums = async(req:AuthRequest, res:Response, next: NextFunction) =>{
        try {
            if(!req.user?.id){
                return res.status(StatusCode.UNAUTHORIZED).json({message: MESSAGES.UNAUTHORIZED})
            }
            const response = await this._fetchAlbumsUsecase.execute()

            return res.status(StatusCode.OK).json(response.albums)
        } catch (error) {
            next(error)
        }
    }

    songDetails = async(req:AuthRequest, res:Response, next:NextFunction)=>{
        try {
            const userId = req.user?.id
            const songId = req.params.id
            if(!userId || !songId){
                return res.status(StatusCode.UNAUTHORIZED).json({message: MESSAGES.UNAUTHORIZED})
            }

            const result =  await this._songDetailsUsecase.execute(songId, userId)

            return res.status(StatusCode.OK).json(result)
        } catch (error) {
            next(error)
        }
    }

    albumDetails = async(req: AuthRequest, res: Response, next: NextFunction)=>{
        try {
            const userId = req.user?.id
            const albumId = req.params.id
            if(!userId || !albumId){
                return res.status(StatusCode.UNAUTHORIZED).json({message: MESSAGES.UNAUTHORIZED})
            }

            const result = await this._albumDetailsUsecase.execute(albumId, userId)

            return res.status(StatusCode.OK).json(result)
        } catch (error) {
            next(error)
        }
    }

    artistDetails = async(req: AuthRequest, res: Response, next: NextFunction)=>{
        try {
            const userId = req.user?.id
            const artistId = req.params.id
            if(!userId || !artistId){
                return res.status(StatusCode.UNAUTHORIZED).json({message: MESSAGES.UNAUTHORIZED})
            }

            const result = await this._artistDetailsUsecase.execute(artistId)

            return res.status(StatusCode.OK).json(result)
        } catch (error) {
            next(error)
        }
    }

    checkFollowStatus = async(req: AuthRequest, res:Response, next: NextFunction)=>{
        try {
            const followId = req.user?.id
            const targetId = req.params.targetId
            const role = (req.query.role as "user" | "artist") || "user"

             if(!followId || !targetId){
                return res.status(StatusCode.UNAUTHORIZED).json({message: MESSAGES.UNAUTHORIZED})
            }

            const isFollowing = await this._checkFollowStatusUsecase.execute(followId, targetId, role)

            return res.status(StatusCode.OK).json(isFollowing)

        } catch (error) {
            next(error)
        }
    }

    handleFollow = async(req:AuthRequest, res:Response,next: NextFunction)=>{
        try {
            const followId = req.user?.id
            const {targetId} = req.params
            const role = (req.query.role as 'user' | 'artist') || 'user';
            const action = req.method === "POST" ? "follow" : "unfollow"
            if(!followId){
                return res.status(StatusCode.UNAUTHORIZED).json({message: MESSAGES.UNAUTHORIZED})
            }

            await this._followHandleUsecase.execute(followId,targetId,role,action)

            return res.status(StatusCode.OK).json({ message: `Successfully ${action}ed ${role}` })
        } catch (error) {
            next(error)
        }
    }

    following = async(req: AuthRequest, res: Response, next:NextFunction)=>{
        try {
            const userId = req.user?.id
            if(!userId ){
                return res.status(StatusCode.UNAUTHORIZED).json({message: MESSAGES.UNAUTHORIZED})
            }

            const page = parseInt(req.query.page as string) || 1;
            const limit = parseInt(req.query.limit as string) || 6; 

            const following = await this._followingUsecase.execute(userId, page, limit)

            return res.status(StatusCode.OK).json(following)
        } catch (error) {
            next(error)
        }
    }

    followers = async(req: AuthRequest, res: Response, next:NextFunction)=>{
        try {
            const userId = req.user?.id;
            if (!userId) return res.status(StatusCode.UNAUTHORIZED).json({ message: MESSAGES.UNAUTHORIZED });

            const page = parseInt(req.query.page as string) 
            const limit = parseInt(req.query.limit as string) 

            const result = await this._followersUsecase.execute(userId, page, limit);
            
            return res.status(StatusCode.OK).json(result);
        } catch (error) {
            next(error)
        }
    }

    createPlayList = async(req: AuthRequest, res: Response, next: NextFunction)=>{
        try {
            const userId = req.user?.id
            if(!userId ){
                return res.status(StatusCode.UNAUTHORIZED).json({message: MESSAGES.UNAUTHORIZED})
            }

            const playlist = await this._createPlayListUsecase.execute(userId)
            return res.status(StatusCode.CREATED).json(playlist)
        } catch (error) {
            next(error)
        }
    }

    getPlayList = async(req: AuthRequest, res: Response, next: NextFunction)=>{
        try {
            const userId = req.user?.id
            const playListId = req.params.playListId
            if(!userId || !playListId){
                return res.status(StatusCode.UNAUTHORIZED).json({message: MESSAGES.UNAUTHORIZED})
            }

            const playlist = await this._getPlayListUsecase.execute(playListId)

            return res.status(StatusCode.OK).json(playlist)
        } catch (error) {
            next(error)
        }
    }

    getAllPlaylists = async(req: AuthRequest, res: Response, next: NextFunction)=>{
        try {
            const userId = req.user?.id
            const page = Number(req.query.page ) || 1
            const limit = Number(req.query.limit) || Infinity
            if(!userId){
                return res.status(StatusCode.UNAUTHORIZED).json({message: MESSAGES.UNAUTHORIZED})
            }

            const plalists = await this._getAllPlayListUsecase.execute(userId, page, limit)

            return res.status(StatusCode.OK).json(plalists)
        } catch (error) {
            next(error)
        }
    }

    addToPlayList = async(req: AuthRequest, res: Response, next: NextFunction)=>{
        try {
            const userId = req.user?.id
            const playListId = req.params.playListId
            const {songId} = req.body
            if(!userId || !playListId){
                return res.status(StatusCode.UNAUTHORIZED).json({message: MESSAGES.UNAUTHORIZED})
            }

            await this._addToPlayListUsecase.execute(playListId,songId)

            return res.status(StatusCode.CREATED).json({message: "song added to playlist"})
        } catch (error) {
            next(error)
        }
    }

    removeFromPlaylist = async(req:AuthRequest, res:Response, next:NextFunction)=>{
        try {
            const userId = req.user?.id
            const { playlistId, songId } = req.params;
            if(!userId || !playlistId || !songId){
                 return res.status(StatusCode.UNAUTHORIZED).json({message: MESSAGES.UNAUTHORIZED})
            }

            const result = await this._remoevFromPlayListUsecase.execute(playlistId,songId)

            res.status(StatusCode.OK).json(result)
        } catch (error) {
            next(error)
        }
    }

    deletePlayList = async(req:AuthRequest, res:Response, next:NextFunction)=>{
        try {
            const playlistId = req.params.playlistId
            if(!playlistId){
                 return res.status(StatusCode.BAD_REQUEST).json({message: MESSAGES.UNAUTHORIZED})
            }

            const result = await this._deletePlayListUsecase.execute(playlistId)
            const code = result == true ? StatusCode.OK : StatusCode.NOT_FOUND

            res.status(code).json(result)
        } catch (error) {
            next(error)
        }
    }

    searchSongs = async (req: Request, res: Response, next: NextFunction) => {
        try {
        const query = String(req.query.q || "");
        const limit = req.query.limit ? Number(req.query.limit) : undefined;
        const offset = req.query.offset ? Number(req.query.offset) : undefined;

        const songs = await this._searchSongsUseCase.execute({
            query,
            limit,
            offset,
        });


        res.status(StatusCode.OK).json(songs);
        } catch (error) {
        next(error)
        }
    };

    editPlayList = async(req: AuthRequest, res: Response, next: NextFunction)=>{
        try {
            const playListId = req.params.playListId;
            const updateData = req.body; 

            const existingPlaylist = await this._getPlayListEditUsecase.execute(playListId)
            if (!existingPlaylist) {
                return res.status(404).json({ message: "Playlist not found" });
            }
            // Get the full public ID path from the database
            const existingPublicId = existingPlaylist.coverImagePublicId;
            const PLAYLIST_FOLDER = `/playList/${playListId}`

            if(req.file){
                const dataURL = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`
                const editOption : uploadOptionsType={
                    resource_type:"image",
                    public_id: existingPublicId,
                    invalidate: true,
                    folder: !existingPublicId ? PLAYLIST_FOLDER : undefined
                }
                const imageUpload = await cloudinary.uploader.upload(dataURL, editOption)

                updateData.coverImageUrl = imageUpload.secure_url; 
                updateData.coverImagePublicId= imageUpload.public_id
            }
            const result = await this._editPlayListUsecase.execute(playListId, updateData);

            return res.status(StatusCode.OK).json({message: "Playlist updated successfully", data: result});
        } catch (error) {
            next(error);
        }
    }

    searchDiscover = async(req: AuthRequest, res: Response, next: NextFunction)=>{
        try {
            const query = String(req.query.q)

            const searchResult = await this._userSearchDataUsecase.execute(query)
            return res.status(StatusCode.OK).json(searchResult)
        } catch (error) {
            next(error)
        }
    }

    userDetails = async(req:AuthRequest, res: Response, next: NextFunction)=>{
        try {
            const userId = req.params.userId
            if(!userId){
                return res.status(StatusCode.UNAUTHORIZED).json({message: MESSAGES.UNAUTHORIZED})
            }
            const userDetails = await this._getUserProfileDetailsUsecase.execute(userId)
           
            return res.status(StatusCode.OK).json(userDetails)
        } catch (error) {
            next(error)
        }
    }

    friends = async(req: AuthRequest, res:Response, next:NextFunction)=>{
        try {
            const userId = req.user?.id
            if(!userId){
                return res.status(StatusCode.UNAUTHORIZED).json({message: MESSAGES.UNAUTHORIZED})
            }

            const friends = await this._userFriendsListsUseCase.execute(userId)

            return res.status(StatusCode.OK).json(friends)
        } catch (error) {
            next(error)
        }
    }

    allSongs = async (req: AuthRequest, res: Response, next: NextFunction) => {
        
        try {
            if (!req.user?.id) {
                return res.status(StatusCode.UNAUTHORIZED).json({ message: MESSAGES.UNAUTHORIZED });
            }

            const page = parseInt(req.query.page as string) || 1;
            const limit = parseInt(req.query.limit as string) || 12;
            const search = req.query.q as string;

            const result = await this._fetchAllSongsUsecase.execute(page, limit, search);
        
            return res.status(StatusCode.OK).json(result);
        } catch (error) {
            next(error);
        }
    }

    allAlbums = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            if (!req.user?.id) {
                return res.status(StatusCode.UNAUTHORIZED).json({ message: MESSAGES.UNAUTHORIZED });
            }

            const page = parseInt(req.query.page as string) || 1;
            const limit = parseInt(req.query.limit as string) || 12;
            const search = req.query.q as string;

            const result = await this._fetchallAlbumsUsecase.execute(page, limit, search);
 
            return res.status(StatusCode.OK).json(result);
        } catch (error) {
            next(error);
        }
    }

    toggleLike = async(req: AuthRequest, res:Response, next:NextFunction)=>{
        try {
            const songId = req.params.songId
            const userId = req.user?.id
            if (!songId || !userId) {
                return res.status(StatusCode.UNAUTHORIZED).json({ message: MESSAGES.UNAUTHORIZED });
            }

            const response = await this._toggleSongLikeUsecase.execute(songId, userId)
            return res.status(StatusCode.OK).json(response)
        } catch (error) {
            next(error)
        }
    }

    LikedSongs = async(req:AuthRequest, res:Response,next:NextFunction)=>{
        try {
            const userId = req.user?.id
            const page = parseInt(req.query.page as string) || 1
            if ( !userId) {
                return res.status(StatusCode.UNAUTHORIZED).json({ message: MESSAGES.UNAUTHORIZED });
            }

            const response = await this._userLikedSongsUsecase.execute(userId, page)
            return res.status(StatusCode.OK).json(response)
        } catch (error) {
            next(error)
        }
    }

    SubcriptionCheckout = async(req:AuthRequest, res:Response, next:NextFunction)=>{
        try {
            const userId = req.user?.id
            const email = req.user?.email
            const {priceId} = req.body

            if(!userId || !email || !priceId){
                return res.status(StatusCode.UNAUTHORIZED).json(MESSAGES.UNAUTHORIZED)
            }

            const data = await this._premiumSubScriptionUsecase.execute(userId,email,priceId)
         
            return res.status(StatusCode.OK).json({url: data.url})
        } catch (error) {
            next(error)
        }
    }

    upgradeSubscriptionCheckout = async(req:AuthRequest, res:Response,next:NextFunction)=>{
        try {
            const userId = req.user?.id
            if(!userId ){
                return res.status(StatusCode.UNAUTHORIZED).json(MESSAGES.UNAUTHORIZED)
            }

            const result = await this._upgradeSubcriptionCheckOutUsecase.execute(userId)
            return res.status(StatusCode.OK).json({url:result})

        } catch (error) {
            next(error)
        }
    }

    subscription = async(req:AuthRequest, res:Response, next: NextFunction)=>{
        try {
            const userId = req.user?.id
            if(!userId){
                return res.status(StatusCode.UNAUTHORIZED).json(MESSAGES.UNAUTHORIZED)
            }

            const data = await this._getUserSubscriptionDataUsecase.execute(userId)

            return res.status(StatusCode.OK).json(data)
        } catch (error) {
            next(error)
        }
    }

    autoSubscriptionToggle = async(req:AuthRequest, res:Response, next: NextFunction)=>{
        try {
            const { subscriptionId, newValue } = req.body;
        
            if (!subscriptionId || newValue === undefined) {
                return res.status(StatusCode.BAD_REQUEST).json(MESSAGES.MISSING_FIELDS);
            }

            const data = await this._toggleAutoRenewalUseCase.execute(subscriptionId, newValue);

            return res.status(StatusCode.OK).json({ success: data });
        } catch (error) {
            next(error)
        }
    }

    cancelSubscription = async(req:AuthRequest, res:Response, next:NextFunction)=>{
        try {
            const userId = req.user?.id
            const {subscriptionId } = req.body

            if(!userId || !subscriptionId){
                return res.status(StatusCode.BAD_REQUEST).json(MESSAGES.MISSING_FIELDS);
            }

             await this._cancelSubscriptionUseCase.execute(subscriptionId)

            return res.status(StatusCode.OK).json({success: true})
        } catch (error) {
            next(error)
        }
    }

    subscriptionHistory = async(req:AuthRequest, res:Response, next:NextFunction)=>{
        try {
            const userId =  req.user?.id
            if(!userId ){
                return res.status(StatusCode.BAD_REQUEST).json(MESSAGES.MISSING_FIELDS);
            }

            const history = await this._getPaymentHistoryUsecase.execute(userId)

            return res.status(StatusCode.OK).json(history)
        } catch (error) {
            next(error)
        }
    }

    trackSongPlay = async(req:AuthRequest, res:Response, next:NextFunction)=>{
        try {
            const userId = req.user?.id
            const {songId} = req.body
            logger.info("play counting start")
            if(!userId || !songId ){
                return res.status(StatusCode.BAD_REQUEST).json(MESSAGES.MISSING_FIELDS);
            }

            await this._trackSongPlayUsecase.execute(userId, songId)

            return res.status(StatusCode.OK).json({success: true})
        } catch (error) {
            next(error)
        }
    }

    getPrices = async(req:AuthRequest, res:Response,next:NextFunction)=>{
        try {
            const { priceIds } = req.body;

            const countryHeader = req.headers['cloudfront-viewer-country'] ||
            process.env.DEV_COUNTRY;
      
            let country: string;
        
            if (countryHeader) {
                country = Array.isArray(countryHeader) ? countryHeader[0] : countryHeader;
            } else {
                country = process.env.DEV_COUNTRY!
            }

            if (!priceIds || !priceIds.length ) return res.status(StatusCode.BAD_REQUEST).json(MESSAGES.MISSING_FIELDS);

            const prices = await this._getPremiumPricesUsecase.execute(priceIds,country);
 
            return res.status(StatusCode.OK).json(prices);
        } catch (error) {
            next(error)
        }
    }

    deleteNotification = async(req:AuthRequest, res: Response, next: NextFunction)=>{
        try {
            const userId = req.user?.id
            const notificationId = req.params.id
            if(!userId || !notificationId){
                return res.status(StatusCode.BAD_REQUEST).json(MESSAGES.MISSING_FIELDS);
            }

            const response = await this._deleteNotificationUsecase.execute(userId,notificationId)

            return res.status(StatusCode.OK).json(response)

        } catch (error) {
            next(error)
        }
    }

    deleteAllNotifications = async(req:AuthRequest, res: Response, next: NextFunction)=>{
        try {
            const userId = req.user?.id
            if(!userId ){
                return res.status(StatusCode.UNAUTHORIZED).json(MESSAGES.MISSING_FIELDS);
            }

            const response = await this._deleteAllNotificationUsecase.execute(userId)

            return res.status(StatusCode.OK).json(response)

        } catch (error) {
            next(error)
        }
    }

    fetchUser = async(req:AuthRequest, res: Response, next: NextFunction)=>{
        try {
            const userId = req.user?.id
            if(!userId ){
                return res.status(StatusCode.UNAUTHORIZED).json(MESSAGES.MISSING_FIELDS);
            }

            const user = await this._fetchUserDataUsecase.execute(userId)

            return res.status(StatusCode.OK).json({user:user})
        } catch (error) {
            next(error)
        }
    }

}