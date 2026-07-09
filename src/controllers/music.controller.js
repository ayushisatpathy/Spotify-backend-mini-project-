// const musicModel = require("../models/music.model");
// const jwt = require("jsonwebtoken");
// const {uploadFile} = require("../services/storage.service")
// const albumModel = require("../models/album.model")


// async function createMusic(req, res) {
//     const token = req.cookies.token;

//     if (!token) {
//         return res.status(401).json({
//             message: "Unauthorized",
//         });
//     }

//     try {
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);

//     if (decoded.role !== "artist") {
//         return res.status(403).json({
//             message: "You don't have access to create a music",
//         });
//     }
 

// const {title} = req.body;
// const file = req.file;

// const result = await uploadFile(file.buffer.toString("base64"));

// const music = await musicModel.create({
//     uri: result.url,
//     title,
//     artist: decoded.id,
// });

// res.status(201).json({
//     message: "Music created successfully",
//     music: {
//         id: music._id,
//         uri: music.uri,
//         title: music.title,
//         artist: music.artist,
//     },
// });
//     }
// catch (err) {
//     console.log(err);
//     return res.status(401).json({
//         message: "Unauthorized",
//     });
// }

// }

// async function createAlbum(req, res) {
//     const token = req.cookies.token;

//     if (!token) {
//         return res.status(401).json({
//             message: "Unauthorized",
//         });
//     }

//     try {
//         const decoded = jwt.verify(token, process.env.JWT_SECRET);

//         if (decoded.role !== "artist") {
//             return res.status(403).json({
//                 message: "You don't have access to create an album",
//             });
//         }

//         const { title, musics } = req.body;

//         const album = await albumModel.create({
//             title,
//             artist: decoded.id,
//             musics: musics,
//         });

//         res.status(201).json({
//             message: "Album created successfully",
//             album: {
//                 id: album._id,
//                 title: album.title,
//                 artist: album.artist,
//                 musics: album.musics,
//             },
//         });
//     } catch (err) {
//         console.log(err);
//         return res.status(401).json({
//             message: "Unauthorized",
//         });
//     }
// }

// module.exports = {createMusic, createAlbum};
const musicModel = require("../models/music.model");
const { uploadFile } = require("../services/storage.service");
const albumModel = require("../models/album.model");

async function createMusic(req, res) {
    try {
        const { title } = req.body;
        const file = req.file;

        const result = await uploadFile(file.buffer.toString("base64"));

        const music = await musicModel.create({
            uri: result.url,
            title,
            artist: req.user.id,
        });

        res.status(201).json({
            message: "Music created successfully",
            music: {
                id: music._id,
                uri: music.uri,
                title: music.title,
                artist: music.artist,
            },
        });
    } catch (err) {
        console.log(err);
        return res.status(500).json({
            message: "Internal Server Error",
        });
    }
}

async function createAlbum(req, res) {

    try {
        const { title, musics } = req.body;

        const album = await albumModel.create({
            title,
            artist: req.user.id,
            musics,
        });

        res.status(201).json({
            message: "Album created successfully",
            album: {
                id: album._id,
                title: album.title,
                artist: album.artist,
                musics: album.musics,
            },
        });
    } catch (err) {
        console.log(err);
        return res.status(500).json({
            message: "Internal Server Error",
        });
    }
}

async function getAllMusics(req, res) {
    const musics = await musicModel.find().populate("artist","username email");

    res.status(200).json({
        message: "Musics fetched successfully",
        musics: musics,
    });
}

async function getAllAlbums(req,res){
    const albums = await albumModel
    .find()
    .select("title artist -musics").populate("artist", "username email").populate("musics");

res.status(200).json({
    message: "Albums fetched successfully",
    albums: albums,
});
}

async function getAlbumbyId(req, res) {
    try {
        const { albumId } = req.params;

        const album = await albumModel
            .findById(albumId)
            .populate("artist", "username email")
            .populate("musics");

        if (!album) {
            return res.status(404).json({
                message: "Album not found",
            });
        }

        res.status(200).json({
            message: "Album fetched successfully",
            album,
        });
    } catch (err) {
        console.error(err);

        res.status(500).json({
            message: "Internal Server Error",
        });
    }
}

module.exports = {
    createMusic,
    createAlbum,
    getAllMusics,
    getAllAlbums,
    getAlbumbyId,
};