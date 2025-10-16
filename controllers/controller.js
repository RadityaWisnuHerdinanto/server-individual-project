const { compare } = require("../helpers/bcrypt");
const { signToken } = require("../helpers/jwt");
const { User, FavoriteCharacter } = require("../models");
const axios = require("axios");

class Controller {
    static async home(req, res, next) {
        try {
            const { data } = await axios.get('https://gsi.fly.dev/characters/');

            // console.log(data);

            res.status(200).json({
                message: "All Genshin characters",
                data
            });
        } catch (error) {
            next(error);
        }
    }

    static async famousCharacters(req, res, next) {
        try {
            const { GoogleGenAI } = require("@google/genai")

            const ai = new GoogleGenAI({ apiKey: "AIzaSyBBGljnC6Aog7GP4zdsbfYqVNIjzEs0HwE" });

            const response = await ai.models.generateContent({
                model: "gemini-2.0-flash",
                contents: "Please tell me only the name of character of most popular in genshin today only the name without any explanation",
            });
            res.status(200).json(response.candidates[0].content.parts[0].text)
        } catch (error) {
            next(error);
        }
    }

    static async register(req, res, next) {
        try {
            const { username, email, password } = req.body;
            const newUser = await User.create({ username, email, password });
            res.status(201).json({
                id: newUser.id,
                email: newUser.email
            });
        } catch (error) {
            next(error);
        }
    }

    static async login(req, res, next) {
        try {
            const { email, password } = req.body

            if (!email || !password) throw { name: "BadRequest" }

            // proses nyari user bedasarkan email
            const user = await User.findOne({
                where: {
                    email
                }
            })

            if (!user) throw { name: "LoginError" }

            if (!compare(password, user.password)) throw { name: "LoginError" }

            const payload = {
                id: user.id,
                email: user.email,
            }

            const access_token = signToken(payload)

            res.status(200).json({
                access_token
            })
        } catch (error) {
            next(error);
        }
    }
    static async getFavoriteCharacters(req, res, next) {
        try {
            const { id } = req.loginInfo;
            const favChars = await FavoriteCharacter.findAll({
                where: { UserId: id },
                attributes: {
                    exclude: ["createdAt", "updatedAt"]
                }

            });
            res.status(200).json(favChars);
        } catch (error) {
            next(error);
        }
    }

    static async addFavoriteCharacter(req, res, next) {
        try {
            const { id } = req.loginInfo;
            const { characterId } = req.params;

            if (!characterId) throw { name: "BadRequest" };

            const existing = await FavoriteCharacter.findOne({
                where: { UserId: id, CharacterId: characterId }
            });
            if (existing) throw { name: "Conflict", message: "Character already favorited" };

            const newFavChar = await FavoriteCharacter.create({ UserId: id, CharacterId: characterId });

            res.status(201).json(newFavChar);
        } catch (error) {
            next(error);
        }
    }

    static async deleteFavoriteCharacter(req, res, next) {
        try {
            const { characterId } = req.params;
            const { id } = req.loginInfo;

            if (!characterId) throw { name: "BadRequest" };

            const deletedFavChar = await FavoriteCharacter.destroy({
                where: { UserId: id, CharacterId: characterId }
            });

            if (!deletedFavChar) throw { name: "NotFound" };

            res.status(200).json({ message: "Favorite character deleted" });
        } catch (error) {
            next(error);
        }
    }
    static async updateFavoriteCharacterLevel(req, res, next) {
        try {
            const { id } = req.loginInfo;
            const { characterId } = req.params;
            const { level } = req.body;

            if (!level) throw { name: "Level can not be undefined" };

            const [updated] = await FavoriteCharacter.update(
                { level },
                { where: { UserId: id, CharacterId: characterId }, returning: true }
            );

            if (updated === 0) throw { name: "NotFound" };

            const updatedFavChar = await FavoriteCharacter.findOne({
                where: { UserId: id, CharacterId: characterId }
            });

            res.status(200).json({
                message: "Favorite character level updated",
                level: updatedFavChar.level
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = Controller;