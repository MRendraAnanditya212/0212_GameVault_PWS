// Model Sequelize untuk tabel user_wishlists (daftar game impian/backlog pribadi).
module.exports = (sequelize, DataTypes) => {
  const UserWishlist = sequelize.define(
    "UserWishlist",
    {
      id_wishlist: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      user_id: { type: DataTypes.INTEGER, allowNull: false },
      rawg_game_id: { type: DataTypes.INTEGER, allowNull: false },
      game_title: { type: DataTypes.STRING(200), allowNull: false },
      cover_image: { type: DataTypes.TEXT, allowNull: true },
      released_date: { type: DataTypes.STRING(20), allowNull: true },
      metacritic_score: { type: DataTypes.INTEGER, allowNull: true },
      priority_level: {
        type: DataTypes.STRING(10),
        allowNull: false,
        defaultValue: "MEDIUM",
        validate: { isIn: [["HIGH", "MEDIUM", "LOW"]] },
      },
      notes: { type: DataTypes.TEXT, allowNull: true },
    },
    {
      tableName: "user_wishlists",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
      indexes: [{ unique: true, fields: ["user_id", "rawg_game_id"] }],
    }
  );

  UserWishlist.associate = (models) => {
    UserWishlist.belongsTo(models.User, {
      foreignKey: "user_id",
      as: "owner",
    });
  };

  return UserWishlist;
};
