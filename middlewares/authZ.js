const { FavoriteCharacter } = require('../models');

const authorization = async (req, res, next) => {
    try {
        const { id } = req.loginInfo;
        const { characterId } = req.params

        const favChar = await FavoriteCharacter.findByPk(characterId);

        if (!favChar) throw { name: "NotFound" };

        if (favChar.UserId !== id) throw { name: "Forbidden" };

        next();
    } catch (error) {
        next(error);
    }
};

module.exports = authorization;
