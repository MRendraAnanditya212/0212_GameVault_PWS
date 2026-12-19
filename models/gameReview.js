// Model Sequelize untuk tabel game_reviews (ulasan & rating komunitas).
module.exports = (sequelize, DataTypes) => {
  const GameReview = sequelize.define(
    "GameReview",
    {
      id_review: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      user_id: { type: DataTypes.INTEGER, allowNull: false },
      rawg_game_id: { type: DataTypes.INTEGER, allowNull: false },
      game_title: { type: DataTypes.STRING(200), allowNull: false },
      rating_score: {
        type: DataTypes.DECIMAL(2, 1),
        allowNull: false,
        validate: { min: 1.0, max: 5.0 },
      },
      play_status: {
        type: DataTypes.STRING(15),
        allowNull: false,
        validate: { isIn: [["PLAYING", "COMPLETED", "DROPPED"]] },
      },
      review_text: { type: DataTypes.TEXT, allowNull: false },
    },
    {
      tableName: "game_reviews",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
    }
  );

  GameReview.associate = (models) => {
    GameReview.belongsTo(models.User, {
      foreignKey: "user_id",
      as: "author",
    });
  };

  return GameReview;
};
