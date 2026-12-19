// Model Sequelize untuk tabel curated_collections (koleksi game kurasi admin).
module.exports = (sequelize, DataTypes) => {
  const CuratedCollection = sequelize.define(
    "CuratedCollection",
    {
      id_collection: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      title: { type: DataTypes.STRING(150), allowNull: false },
      category_tag: { type: DataTypes.STRING(50), allowNull: false },
      description: { type: DataTypes.TEXT, allowNull: false },
      banner_url: { type: DataTypes.TEXT, allowNull: true },
      created_by: { type: DataTypes.INTEGER, allowNull: false },
    },
    {
      tableName: "curated_collections",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: false,
    }
  );

  CuratedCollection.associate = (models) => {
    CuratedCollection.belongsTo(models.User, {
      foreignKey: "created_by",
      as: "curator",
    });
    CuratedCollection.hasMany(models.CollectionGame, {
      foreignKey: "collection_id",
      as: "games",
      onDelete: "CASCADE",
    });
  };

  return CuratedCollection;
};
