const express = require('express');
const Controller = require('../controllers/controller');
const errorHandler = require('../middlewares/errorHandler');
const authentication = require('../middlewares/auth');
const authorization = require('../middlewares/authZ');
const router = express.Router();

router.get('/', (req, res) => {
    res.redirect('/login');
})

router.post('/register', Controller.register);
router.post('/login', Controller.login);
router.get('/famous/character', Controller.famousCharacters);

router.use(authentication)

router.get('/characters', Controller.home);
router.get('/favorite-characters', Controller.getFavoriteCharacters);
router.post('/favorite-characters/:characterId', Controller.addFavoriteCharacter);
router.delete('/favorite-characters/:characterId', authorization, Controller.deleteFavoriteCharacter);
router.patch('/favorite-characters/:characterId', authorization, Controller.updateFavoriteCharacterLevel);

router.use(errorHandler)
module.exports = router;
