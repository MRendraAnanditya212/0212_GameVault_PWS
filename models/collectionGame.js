// Model Sequelize untuk tabel collection_games (entri game di dalam koleksi kurasi).
module.exports = (sequelize, DataTypes) => {
  const CollectionGame = sequelize.define(
    "CollectionGame",
    {
      id_entry: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      collection_id: { type: DataTypes.INTEGER, allowNull: false },
      rawg_game_id: { type: DataTypes.INTEGER, allowNull: false },
      game_title: { type: DataTypes.STRING(200), allowNull: false },
      cover_image: { type: DataTypes.TEXT, allowNull: true },
      curator_note: { type: DataTypes.TEXT, allowNull: true },
    },
    {
      tableName: "collection_games",
      timestamps: false,
      indexes: [{ unique: true, fields: ["collection_id", "rawg_game_id"] }],
    }
  );

  CollectionGame.associate = (models) => {
    CollectionGame.belongsTo(models.CuratedCollection, {
      foreignKey: "collection_id",
      as: "collection",
    });
  };

  return CollectionGame;
};
