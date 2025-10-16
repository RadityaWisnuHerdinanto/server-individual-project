'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class FavoriteCharacter extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      FavoriteCharacter.belongsTo(models.User, { foreignKey: "UserId" })
      // define association here
    }
  }
  FavoriteCharacter.init({
    UserId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    CharacterId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    obtainedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    level: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
      validate: {
        min: 1,
        max: 90
      }
    },
  }, {
    sequelize,
    modelName: 'FavoriteCharacter',
  });
  return FavoriteCharacter;
};