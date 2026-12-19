// Model Sequelize untuk tabel users (akun pengguna & role ADMIN/USER).
module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define(
    "User",
    {
      id_user: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      nama_lengkap: { type: DataTypes.STRING(100), allowNull: false },
      email: { type: DataTypes.STRING(120), allowNull: false, unique: true },
      password_hash: { type: DataTypes.TEXT, allowNull: false },
      gamer_tag: { type: DataTypes.STRING(50), allowNull: false, unique: true },
      role: {
        type: DataTypes.STRING(10),
        allowNull: false,
        defaultValue: "USER",
        validate: { isIn: [["ADMIN", "USER"]] },
      },
      refresh_token: { type: DataTypes.TEXT, allowNull: true },
    },
    {
      tableName: "users",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: false,
    }
  );

  User.associate = (models) => {
    User.hasMany(models.CuratedCollection, {
      foreignKey: "created_by",
      as: "collections",
      onDelete: "CASCADE",
    });
    User.hasMany(models.GameReview, {
      foreignKey: "user_id",
      as: "reviews",
      onDelete: "CASCADE",
    });
    User.hasMany(models.UserWishlist, {
      foreignKey: "user_id",
      as: "wishlists",
      onDelete: "CASCADE",
    });
  };

  return User;
};
