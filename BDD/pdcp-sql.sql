-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 30-10-2025 a las 20:54:58
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `pdcp-sql`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `listas`
--

CREATE TABLE `listas` (
  `id_lista` int(11) NOT NULL,
  `fecha` date NOT NULL,
  `nombre` varchar(200) NOT NULL,
  `archivada` tinyint(1) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `listas`
--

INSERT INTO `listas` (`id_lista`, `fecha`, `nombre`, `archivada`) VALUES
(103, '2025-10-29', 'Lista 29/10/2025', 0),
(104, '2025-10-30', 'Lista 30/10/2025', 0);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `registros`
--

CREATE TABLE `registros` (
  `id` int(11) NOT NULL,
  `id_lista` int(11) NOT NULL,
  `apellido` varchar(255) NOT NULL,
  `curso` varchar(10) NOT NULL,
  `numeros_maquinas` varchar(255) NOT NULL,
  `total` int(255) NOT NULL,
  `cargador` varchar(255) NOT NULL,
  `hdmi` varchar(255) NOT NULL,
  `hora_ing` time NOT NULL,
  `hora_dev` datetime DEFAULT NULL,
  `devueltas` tinyint(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `registros`
--

INSERT INTO `registros` (`id`, `id_lista`, `apellido`, `curso`, `numeros_maquinas`, `total`, `cargador`, `hdmi`, `hora_ing`, `hora_dev`, `devueltas`) VALUES
(42, 104, 'Asd', 'asd', '[{\"carro\":\"A\",\"maquinas\":\"asda\"}]', 1, '', '', '16:40:00', NULL, 0),
(43, 104, 'Herrera', '6to 2da', '[{\"carro\":\"A\",\"maquinas\":\"4\"}]', 1, '', '', '16:23:00', NULL, 0);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuarios`
--

CREATE TABLE `usuarios` (
  `id` int(11) NOT NULL,
  `usuario` varchar(255) NOT NULL,
  `contraseña` varchar(255) NOT NULL,
  `rol` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `usuarios`
--

INSERT INTO `usuarios` (`id`, `usuario`, `contraseña`, `rol`) VALUES
(10, 'anderson', '$2b$10$Yqog5jBt.1W0WCTpaOTvOebC.MKBG18DsG9c8NqSMbWRQ5ThC7zAq', 'anderson'),
(17, 'tobi', '$2b$10$knWBNcRPHHLObD9qJ6aEne15Gw6Hy10MuvwOPH6kOvfnaq2SuoWie', 'admin'),
(20, 'admin', '$2b$10$JvuR/sNolAoMFCVQgQHsouR4oDwV2scCK8jfHXx3EFVi93PKkSeWS', 'admin');

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `listas`
--
ALTER TABLE `listas`
  ADD PRIMARY KEY (`id_lista`);

--
-- Indices de la tabla `registros`
--
ALTER TABLE `registros`
  ADD PRIMARY KEY (`id`),
  ADD KEY `foreign_key_prestamos_listas` (`id_lista`);

--
-- Indices de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `listas`
--
ALTER TABLE `listas`
  MODIFY `id_lista` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=105;

--
-- AUTO_INCREMENT de la tabla `registros`
--
ALTER TABLE `registros`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=44;

--
-- AUTO_INCREMENT de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `registros`
--
ALTER TABLE `registros`
  ADD CONSTRAINT `foreign_key_prestamos_listas` FOREIGN KEY (`id_lista`) REFERENCES `listas` (`id_lista`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
