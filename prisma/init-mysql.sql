-- Script d'initialisation de la base MySQL pour Maison d'Édition Jupiter
CREATE DATABASE IF NOT EXISTS `edition_jupiter`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- Optionnel : créer un utilisateur dédié pour la production
-- CREATE USER 'jupiter_app'@'localhost' IDENTIFIED BY 'MotDePasseRobuste!';
-- GRANT ALL PRIVILEGES ON `edition_jupiter`.* TO 'jupiter_app'@'localhost';
-- FLUSH PRIVILEGES;
