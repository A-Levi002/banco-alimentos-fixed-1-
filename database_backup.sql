--
-- PostgreSQL database dump
--

\restrict h4PJwjGJtRIjAwo38lHehWLC1S3MUy2e5tVA4EibkWpSAd2x1QPeRZgEuoNUhDd

-- Dumped from database version 18.2
-- Dumped by pg_dump version 18.2

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: alertas; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.alertas (
    id integer NOT NULL,
    producto_id integer NOT NULL,
    tipo character varying(100) NOT NULL,
    descripcion text,
    estado character varying(50) DEFAULT 'sin_resolver'::character varying,
    resolucion text,
    fecha_creacion timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    fecha_resolucion timestamp without time zone,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT alertas_estado_check CHECK (((estado)::text = ANY ((ARRAY['sin_resolver'::character varying, 'resuelta'::character varying])::text[])))
);


ALTER TABLE public.alertas OWNER TO postgres;

--
-- Name: alertas_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.alertas_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.alertas_id_seq OWNER TO postgres;

--
-- Name: alertas_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.alertas_id_seq OWNED BY public.alertas.id;


--
-- Name: almacenes; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.almacenes (
    id integer NOT NULL,
    nombre character varying(255) NOT NULL,
    tipo character varying(100),
    capacidad_m3 numeric(10,2) NOT NULL,
    ocupacion_porcentaje numeric(5,2) DEFAULT 0,
    temperatura numeric(5,2),
    humedad numeric(5,2),
    encargado character varying(255),
    estado character varying(50) DEFAULT 'activo'::character varying,
    ultima_actualizacion timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT almacenes_estado_check CHECK (((estado)::text = ANY ((ARRAY['activo'::character varying, 'mantenimiento'::character varying, 'inactivo'::character varying])::text[])))
);


ALTER TABLE public.almacenes OWNER TO postgres;

--
-- Name: almacenes_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.almacenes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.almacenes_id_seq OWNER TO postgres;

--
-- Name: almacenes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.almacenes_id_seq OWNED BY public.almacenes.id;


--
-- Name: comunidades; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.comunidades (
    id integer NOT NULL,
    nombre character varying(255) NOT NULL,
    departamento character varying(100) NOT NULL,
    region character varying(100) NOT NULL,
    beneficiarios integer,
    frecuencia_distribucion character varying(100),
    contacto character varying(255),
    descripcion text,
    estado character varying(50) DEFAULT 'activa'::character varying,
    latitud numeric(10,6),
    longitud numeric(10,6),
    ultima_entrega date,
    total_recibido_kg numeric(10,2) DEFAULT 0,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT comunidades_estado_check CHECK (((estado)::text = ANY ((ARRAY['activa'::character varying, 'pendiente'::character varying, 'inactiva'::character varying])::text[])))
);


ALTER TABLE public.comunidades OWNER TO postgres;

--
-- Name: comunidades_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.comunidades_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.comunidades_id_seq OWNER TO postgres;

--
-- Name: comunidades_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.comunidades_id_seq OWNED BY public.comunidades.id;


--
-- Name: distribuciones; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.distribuciones (
    id integer NOT NULL,
    comunidad_id integer NOT NULL,
    producto_id integer NOT NULL,
    cantidad numeric(10,2) NOT NULL,
    unidad character varying(50) NOT NULL,
    fecha_distribucion timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    observaciones text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.distribuciones OWNER TO postgres;

--
-- Name: distribuciones_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.distribuciones_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.distribuciones_id_seq OWNER TO postgres;

--
-- Name: distribuciones_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.distribuciones_id_seq OWNED BY public.distribuciones.id;


--
-- Name: movimientos; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.movimientos (
    id integer NOT NULL,
    producto_id integer NOT NULL,
    tipo character varying(50) NOT NULL,
    cantidad numeric(10,2) NOT NULL,
    unidad character varying(50) NOT NULL,
    motivo character varying(255),
    fecha_movimiento timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    almacen_id integer,
    CONSTRAINT movimientos_tipo_check CHECK (((tipo)::text = ANY ((ARRAY['entrada'::character varying, 'salida'::character varying])::text[])))
);


ALTER TABLE public.movimientos OWNER TO postgres;

--
-- Name: movimientos_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.movimientos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.movimientos_id_seq OWNER TO postgres;

--
-- Name: movimientos_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.movimientos_id_seq OWNED BY public.movimientos.id;


--
-- Name: productos; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.productos (
    id integer NOT NULL,
    categoria character varying(100) NOT NULL,
    nombre character varying(255) NOT NULL,
    cantidad numeric(10,2) NOT NULL,
    unidad character varying(50) NOT NULL,
    fecha_vencimiento date NOT NULL,
    estado character varying(50) DEFAULT 'disponible'::character varying,
    precio_unitario numeric(10,2),
    proveedor character varying(255),
    descripcion text,
    imagen_url text,
    informacion_nutricional text,
    vida_util_dias integer,
    origen character varying(255),
    temperatura_conservacion character varying(100),
    humedad_conservacion character varying(100),
    ultima_auditoria date,
    proxima_auditoria date,
    color_hex character varying(7) DEFAULT '#c0392b'::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    almacen_id integer,
    CONSTRAINT productos_estado_check CHECK (((estado)::text = ANY ((ARRAY['disponible'::character varying, 'por_vencer'::character varying, 'vencido'::character varying])::text[])))
);


ALTER TABLE public.productos OWNER TO postgres;

--
-- Name: productos_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.productos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.productos_id_seq OWNER TO postgres;

--
-- Name: productos_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.productos_id_seq OWNED BY public.productos.id;


--
-- Name: alertas id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.alertas ALTER COLUMN id SET DEFAULT nextval('public.alertas_id_seq'::regclass);


--
-- Name: almacenes id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.almacenes ALTER COLUMN id SET DEFAULT nextval('public.almacenes_id_seq'::regclass);


--
-- Name: comunidades id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.comunidades ALTER COLUMN id SET DEFAULT nextval('public.comunidades_id_seq'::regclass);


--
-- Name: distribuciones id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.distribuciones ALTER COLUMN id SET DEFAULT nextval('public.distribuciones_id_seq'::regclass);


--
-- Name: movimientos id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.movimientos ALTER COLUMN id SET DEFAULT nextval('public.movimientos_id_seq'::regclass);


--
-- Name: productos id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.productos ALTER COLUMN id SET DEFAULT nextval('public.productos_id_seq'::regclass);


--
-- Data for Name: alertas; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.alertas (id, producto_id, tipo, descripcion, estado, resolucion, fecha_creacion, fecha_resolucion, created_at, updated_at) FROM stdin;
2	2	vencimiento	Producto vence en 2 días. Priorizar distribución urgente.	sin_resolver	\N	2026-05-03 18:20:48.297059	\N	2026-05-03 18:20:48.297059	2026-05-03 18:20:48.297059
3	3	vencimiento	Producto vence en 7 días. Planificar distribución esta semana.	sin_resolver	\N	2026-05-03 18:20:48.297059	\N	2026-05-03 18:20:48.297059	2026-05-03 18:20:48.297059
4	4	vencimiento	Producto vence en 11 días. Monitorear stock.	sin_resolver	\N	2026-05-03 18:20:48.297059	\N	2026-05-03 18:20:48.297059	2026-05-03 18:20:48.297059
5	6	vencimiento	Producto vence en 31 días. Incluir en próxima distribución.	sin_resolver	\N	2026-05-03 18:20:48.297059	\N	2026-05-03 18:20:48.297059	2026-05-03 18:20:48.297059
1	1	vencimiento	Producto vencido hace 3 días. Requiere acción inmediata.	resuelta	El alto	2026-05-03 18:20:48.297059	2026-05-03 19:37:11.584438	2026-05-03 18:20:48.297059	2026-05-03 18:20:48.297059
8	12	vencimiento	Producto vence en 0 días. ¡Priorizar distribución urgente!	sin_resolver	\N	2026-05-06 10:52:36.274292	\N	2026-05-06 10:52:36.274292	2026-05-06 10:52:36.274292
9	16	vencimiento	Producto vence en 12 días. Monitorear stock.	sin_resolver	\N	2026-05-07 00:58:39.408676	\N	2026-05-07 00:58:39.408676	2026-05-07 00:58:39.408676
\.


--
-- Data for Name: almacenes; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.almacenes (id, nombre, tipo, capacidad_m3, ocupacion_porcentaje, temperatura, humedad, encargado, estado, ultima_actualizacion, created_at, updated_at) FROM stdin;
1	Sala Fresca	Refrigerada	400.00	95.00	3.50	72.00	Carlos Ruiz	activo	2026-05-07 00:58:39.408676	2026-05-03 18:20:48.297059	2026-05-07 00:58:39.408676
2	Sala de Manipulación	Procesamiento	600.00	95.00	20.20	58.00	María González	activo	2026-05-07 00:58:39.408676	2026-05-03 18:20:48.297059	2026-05-07 00:58:39.408676
3	Almacén Procesados	Almacenamiento	600.00	95.00	18.50	45.00	Pedro Mamani	activo	2026-05-07 00:58:39.408676	2026-05-03 18:20:48.297059	2026-05-07 00:58:39.408676
\.


--
-- Data for Name: comunidades; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.comunidades (id, nombre, departamento, region, beneficiarios, frecuencia_distribucion, contacto, descripcion, estado, latitud, longitud, ultima_entrega, total_recibido_kg, created_at, updated_at) FROM stdin;
2	Comunidad Tarata	Cochabamba	Valles	2100	Quincenal	\N	Comunidad agrícola en los valles cochabambinos.	activa	-17.616700	-66.016700	2026-04-25	8900.00	2026-05-03 18:20:48.297059	2026-05-03 18:20:48.297059
3	Comunidad Warnes	Santa Cruz	Llanos	5600	Mensual	\N	Comunidad en expansión en los llanos orientales.	activa	-17.516700	-63.166700	2026-04-30	22100.00	2026-05-03 18:20:48.297059	2026-05-03 18:20:48.297059
4	Comunidad Uyuni	Potosí	Altiplano	1800	Mensual	\N	Comunidad minera cerca del Salar de Uyuni.	activa	-20.466700	-66.833300	2026-04-20	6700.00	2026-05-03 18:20:48.297059	2026-05-03 18:20:48.297059
5	Comunidad Vallegrande	Santa Cruz	Valles	1200	Quincenal	\N	Comunidad histórica en los valles cruceños.	activa	-18.483300	-64.100000	2026-04-22	4500.00	2026-05-03 18:20:48.297059	2026-05-03 18:20:48.297059
6	Comunidad Trinidad	Beni	Llanos	2900	Mensual	\N	Capital del Beni, comunidades ribereñas.	activa	-14.833300	-64.900000	2026-04-18	11200.00	2026-05-03 18:20:48.297059	2026-05-03 18:20:48.297059
7	Comunidad Tarija Centro	Tarija	Valles	1500	Mensual	\N	Centro urbano tarijeño con comunidades periféricas vulnerables.	activa	-21.533300	-64.733300	2026-04-15	5400.00	2026-05-03 18:20:48.297059	2026-05-03 18:20:48.297059
8	Comunidad Cobija	Pando	Oriente	900	Quincenal	\N	Capital pandina, zona fronteriza con Brasil.	activa	-11.033300	-68.733300	2026-04-10	3200.00	2026-05-03 18:20:48.297059	2026-05-03 18:20:48.297059
9	Comunidad Sucre	Chuquisaca	Valles	2300	Mensual	\N	Comunidades periféricas de la capital constitucional.	activa	-19.047800	-65.259700	2026-04-27	9800.00	2026-05-03 18:20:48.297059	2026-05-03 18:20:48.297059
10	Comunidad Oruro Sur	Oruro	Altiplano	1700	Mensual	\N	Comunidades mineras del altiplano orureño con alta vulnerabilidad.	activa	-17.983300	-67.150000	2026-04-19	6100.00	2026-05-03 18:20:48.297059	2026-05-03 18:20:48.297059
11	Colquiri	La Paz	Altiplano	800	\N	\N	Comunidad minera en el altiplano paceño con necesidades urgentes de alimentación.	pendiente	-17.383300	-66.216700	\N	0.00	2026-05-03 18:20:48.297059	2026-05-03 18:20:48.297059
12	Achacachi	La Paz	Altiplano	1200	\N	\N	Centro agrícola aymara con déficit nutricional en niños menores de 5 años.	pendiente	-16.033300	-68.683300	\N	0.00	2026-05-03 18:20:48.297059	2026-05-03 18:20:48.297059
13	Rurrenabaque	Beni	Oriente	600	\N	\N	Puerta de entrada a la Amazonía, comunidades ribereñas sin acceso estable a alimentos básicos.	pendiente	-14.433300	-67.533300	\N	0.00	2026-05-03 18:20:48.297059	2026-05-03 18:20:48.297059
14	Riberalta	Beni	Oriente	1500	\N	\N	Capital del caucho, comunidades indígenas requieren apoyo alimentario periódico.	pendiente	-11.000000	-66.066700	\N	0.00	2026-05-03 18:20:48.297059	2026-05-03 18:20:48.297059
15	Yacuiba	Tarija	Llanos	2000	\N	\N	Ciudad fronteriza con alta migración interna y demanda creciente de ayuda.	pendiente	-22.016700	-63.683300	\N	0.00	2026-05-03 18:20:48.297059	2026-05-03 18:20:48.297059
16	Villamontes	Tarija	Llanos	900	\N	\N	Región chaqueña con periodos de sequía que afectan la producción local.	pendiente	-21.250000	-63.500000	\N	0.00	2026-05-03 18:20:48.297059	2026-05-03 18:20:48.297059
17	Camiri	Santa Cruz	Llanos	1100	\N	\N	Zona petrolera del Chaco con comunidades dispersas sin cobertura regular.	pendiente	-20.033300	-63.516700	\N	0.00	2026-05-03 18:20:48.297059	2026-05-03 18:20:48.297059
18	Samaipata	Santa Cruz	Valles	500	\N	\N	Valle templado con agricultura familiar vulnerable a eventos climáticos.	pendiente	-18.183300	-63.883300	\N	0.00	2026-05-03 18:20:48.297059	2026-05-03 18:20:48.297059
19	Padcaya	Tarija	Valles	400	\N	\N	Zona fronteriza con Argentina, acceso limitado a alimentos subsidiados.	pendiente	-21.900000	-64.716700	\N	0.00	2026-05-03 18:20:48.297059	2026-05-03 18:20:48.297059
20	Copacabana	La Paz	Altiplano	700	\N	\N	Población turística con comunidades locales subalimentadas en temporada baja.	pendiente	-16.166700	-69.083300	\N	0.00	2026-05-03 18:20:48.297059	2026-05-03 18:20:48.297059
21	samuel	Cochabamba	Valles	100	Mensual	prueba@gmail.com	pobre xd	activa	\N	\N	\N	0.00	2026-05-03 18:36:54.73951	2026-05-03 18:36:54.73951
1	Comunidad El Alto	La Paz	Altiplano	3400	Mensual	\N	Comunidad urbana del altiplano paceño con alta demanda alimentaria.	activa	-16.504400	-68.163300	2026-05-05	12510.00	2026-05-03 18:20:48.297059	2026-05-05 22:25:33.306828
24	Samuel	Cochabamba	Valles	10	Mensual	samuel@gmail.com	pobre xd	activa	\N	\N	2026-05-06	11.00	2026-05-03 20:07:09.005151	2026-05-06 15:32:47.023497
\.


--
-- Data for Name: distribuciones; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.distribuciones (id, comunidad_id, producto_id, cantidad, unidad, fecha_distribucion, observaciones, created_at, updated_at) FROM stdin;
1	1	5	10.00	kg	2026-05-05 22:25:33.306828	Prueba	2026-05-05 22:25:33.306828	2026-05-05 22:25:33.306828
2	24	12	1.00	kg	2026-05-05 22:35:30.370569	Distribución a Samuel - Cochabamba, Valles	2026-05-05 22:35:30.370569	2026-05-05 22:35:30.370569
3	24	12	9.00	kg	2026-05-06 11:07:46.744357	Distribución a Samuel - Cochabamba, Valles	2026-05-06 11:07:46.744357	2026-05-06 11:07:46.744357
4	24	1	1.00	kg	2026-05-06 15:32:47.023497	Distribución a Samuel - Cochabamba, Valles	2026-05-06 15:32:47.023497	2026-05-06 15:32:47.023497
\.


--
-- Data for Name: movimientos; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.movimientos (id, producto_id, tipo, cantidad, unidad, motivo, fecha_movimiento, created_at, updated_at, almacen_id) FROM stdin;
1	5	entrada	200.00	kg	Donación Fundación Caritas	2026-04-28 09:30:00	2026-05-03 18:20:48.297059	2026-05-03 18:20:48.297059	\N
2	3	salida	50.00	L	Distribución Comunidad El Alto	2026-04-28 11:15:00	2026-05-03 18:20:48.297059	2026-05-03 18:20:48.297059	\N
3	7	entrada	150.00	kg	Compra estatal	2026-04-27 14:00:00	2026-05-03 18:20:48.297059	2026-05-03 18:20:48.297059	\N
4	6	salida	80.00	kg	Distribución Cochabamba	2026-04-27 16:45:00	2026-05-03 18:20:48.297059	2026-05-03 18:20:48.297059	\N
5	2	entrada	300.00	latas	Donación ONG Internacional	2026-04-26 10:20:00	2026-05-03 18:20:48.297059	2026-05-03 18:20:48.297059	\N
6	9	salida	100.00	kg	Distribución Santa Cruz	2026-04-26 13:30:00	2026-05-03 18:20:48.297059	2026-05-03 18:20:48.297059	\N
7	8	entrada	400.00	kg	Compra estatal	2026-04-25 08:00:00	2026-05-03 18:20:48.297059	2026-05-03 18:20:48.297059	\N
8	5	salida	120.00	kg	Distribución La Paz	2026-04-25 15:10:00	2026-05-03 18:20:48.297059	2026-05-03 18:20:48.297059	\N
9	3	entrada	100.00	kg	Donacin	2026-05-03 20:10:13.636076	2026-05-03 20:10:13.636076	2026-05-03 20:10:13.636076	\N
10	5	entrada	1.00	kg	Ingreso desde inventario	2026-05-03 20:53:32.766392	2026-05-03 20:53:32.766392	2026-05-03 20:53:32.766392	\N
11	10	entrada	1.00	kg	Ingreso desde inventario	2026-05-03 20:53:57.812316	2026-05-03 20:53:57.812316	2026-05-03 20:53:57.812316	\N
12	2	entrada	1.00	latas	Ingreso desde inventario	2026-05-04 09:41:06.457856	2026-05-04 09:41:06.457856	2026-05-04 09:41:06.457856	\N
13	8	entrada	1.00	kg	Ingreso desde inventario	2026-05-04 09:41:34.422893	2026-05-04 09:41:34.422893	2026-05-04 09:41:34.422893	\N
14	5	salida	10.00	kg	Distribución a comunidad #1 - Prueba	2026-05-05 22:25:33.306828	2026-05-05 22:25:33.306828	2026-05-05 22:25:33.306828	\N
15	12	salida	1.00	kg	Distribución a comunidad #24 - Distribución a Samuel - Cochabamba, Valles	2026-05-05 22:35:30.370569	2026-05-05 22:35:30.370569	2026-05-05 22:35:30.370569	\N
16	12	salida	9.00	kg	Distribución a comunidad #24 - Distribución a Samuel - Cochabamba, Valles	2026-05-06 11:07:46.744357	2026-05-06 11:07:46.744357	2026-05-06 11:07:46.744357	\N
17	1	salida	1.00	kg	Distribución a comunidad #24 - Distribución a Samuel - Cochabamba, Valles	2026-05-06 15:32:47.023497	2026-05-06 15:32:47.023497	2026-05-06 15:32:47.023497	\N
\.


--
-- Data for Name: productos; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.productos (id, categoria, nombre, cantidad, unidad, fecha_vencimiento, estado, precio_unitario, proveedor, descripcion, imagen_url, informacion_nutricional, vida_util_dias, origen, temperatura_conservacion, humedad_conservacion, ultima_auditoria, proxima_auditoria, color_hex, created_at, updated_at, almacen_id) FROM stdin;
4	Cereales	Avena en Hojuelas	150.00	kg	2026-05-12	por_vencer	9.50	Granos del Valle S.R.L.	Hojuelas de avena integral de cocción rápida.	https://images.unsplash.com/photo-1517673132405-a56a62b18caf?w=600&q=80	Energía: 389kcal, Proteínas: 17g, Fibra: 11g, Carbohidratos: 66g	365	Cochabamba, Bolivia	< 25°C	< 60%	2026-01-20	2026-07-20	#c8a870	2026-05-03 18:20:48.297059	2026-05-03 18:20:48.297059	3
5	Cereales	Arroz Blanco	441.00	kg	2026-05-15	disponible	7.00	Arrocera del Oriente	Arroz blanco largo fino, granos sin cáscara.	https://images.pexels.com/photos/4110256/pexels-photo-4110256.jpeg?auto=compress&cs=tinysrgb&w=600	Energía: 360kcal, Proteínas: 7g, Carbohidratos: 79g	730	Santa Cruz, Bolivia	Ambiente	< 70%	2026-01-05	2026-07-05	#f0f0e8	2026-05-03 18:20:48.297059	2026-05-05 22:25:33.306828	3
13	Lácteos	leche fresca	10.00	L	2026-05-07	disponible	\N	Pil	leche entera ultrapasteurizada y homogeneizada.	https://images.openfoodfacts.org/images/products/777/290/500/0036/front_es.27.400.jpg	\N	\N	\N	\N	\N	\N	\N	#c0392b	2026-05-06 10:03:39.120111	2026-05-06 10:03:39.120111	1
2	Conservas	Sardina enlatada	421.00	latas	2026-05-03	por_vencer	8.00	Pescados del Sur Ltda.	Sardinas en aceite vegetal, conserva de alta proteína.	https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&q=80	Energía: 208kcal, Proteínas: 24g, Grasas: 12g, Omega-3: 2.8g	1825	Perú	Ambiente	Ambiente	2026-02-15	2026-08-15	#8b6347	2026-05-03 18:20:48.297059	2026-05-04 09:41:06.457856	2
3	Aceites	Aceite Vegetal	280.00	L	2026-05-08	por_vencer	15.00	Aceites Bolivia S.A.	Aceite vegetal refinado de soja y girasol.	https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&q=80	Energía: 884kcal, Grasas: 100g, Vitamina E: 15mg	540	Santa Cruz, Bolivia	< 30°C	< 70%	2026-03-01	2026-09-01	#d4a800	2026-05-03 18:20:48.297059	2026-05-03 20:10:13.636076	2
11	Aceites	aceite agranel	10.00	L	2026-05-14	disponible	\N	cocha	nose		\N	\N	\N	\N	\N	\N	\N	#c0392b	2026-05-04 15:09:32.166298	2026-05-04 15:09:32.166298	2
6	Cereales	Harina de Trigo	320.00	kg	2026-06-01	disponible	6.50	Molinos del Norte	Harina de trigo todo uso, enriquecida con hierro y ácido fólico.	https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=600&q=80	Energía: 364kcal, Proteínas: 10g, Carbohidratos: 76g, Hierro: 4.5mg	365	La Paz, Bolivia	< 25°C	< 65%	2026-01-10	2026-07-10	#d4b89c	2026-05-03 18:20:48.297059	2026-05-03 18:20:48.297059	3
7	Legumbres	Frijoles Negros	280.00	kg	2026-07-20	disponible	11.00	Leguminosas Bolivia	Frijoles negros secos de alta calidad proteica.	https://images.unsplash.com/photo-1551754655-cd27e38d2076?w=600&q=80	Energía: 341kcal, Proteínas: 22g, Fibra: 15g, Hierro: 5.9mg	730	Cochabamba, Bolivia	Ambiente	< 65%	2026-02-15	2026-08-15	#2a2018	2026-05-03 18:20:48.297059	2026-05-03 18:20:48.297059	3
9	Endulzantes	Azúcar Refinada	510.00	kg	2026-09-15	disponible	8.00	Ingenio Guabirá	Azúcar blanca refinada de caña de azúcar boliviana.	https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=600&q=80	Energía: 387kcal, Carbohidratos: 100g	1095	Santa Cruz, Bolivia	Ambiente	< 60%	2026-01-20	2026-07-20	#f0ece0	2026-05-03 18:20:48.297059	2026-05-03 18:20:48.297059	3
10	Condimentos	Sal Yodada	76.00	kg	2027-01-10	disponible	3.00	Salinas de Bolivia	Sal refinada yodada con yodo para prevención de bocio.	https://images.unsplash.com/photo-1518110925495-5fe2fda0442c?w=600&q=80	Sodio: 38,500mg/100g, Yodo: 30-60 mg/kg	1825	Oruro, Bolivia	Ambiente	< 75%	2026-03-01	2026-09-01	#c8d8e8	2026-05-03 18:20:48.297059	2026-05-03 20:53:57.812316	3
8	Cereales	Maíz en Grano	601.00	kg	2026-08-30	disponible	5.50	Agro Santa Cruz	Maíz amarillo en grano, apto para consumo humano y procesamiento.	https://images.unsplash.com/photo-1601593346740-925612772716?w=600&q=80	Energía: 365kcal, Proteínas: 9g, Carbohidratos: 74g, Fibra: 7g	365	Santa Cruz, Bolivia	< 25°C	< 70%	2026-03-01	2026-09-01	#e8c840	2026-05-03 18:20:48.297059	2026-05-04 09:41:34.422893	3
14	Aceites	Aceite	50.00	L	2026-05-15	disponible	\N	Borges	aceite de oliva extra virgen.	https://images.openfoodfacts.org/images/products/841/017/910/0036/front_es.87.400.jpg	\N	\N	\N	\N	50 %	2026-05-20	2026-05-22	#c0392b	2026-05-06 10:37:49.688817	2026-05-06 10:37:49.688817	2
12	Lácteos	azucar 	0.00	kg	2026-05-07	por_vencer	\N	cochabamba	azucar de calidad	https://images.unsplash.com/photo-1550583724-b2692b85b150?w=600&q=80	\N	\N	\N	\N	40 %	2026-05-08	2026-05-18	#c0392b	2026-05-05 22:09:52.755392	2026-05-06 11:07:46.744357	1
1	Lácteos	Leche en Polvo	94.00	kg	2026-04-28	vencido	12.50	Lácteos del Altiplano S.R.L.	Leche entera en polvo deshidratada spray.	https://images.pexels.com/photos/4110256/pexels-photo-4110256.jpeg?w=600	Energía: 496kcal	730	La Paz, Bolivia	< 25°C	< 5%	2026-01-10	2026-07-10	#f5f0e8	2026-05-03 18:20:48.297059	2026-05-06 15:32:47.023497	1
16	Endulzantes	Fanta sabor Naranja	100.00	L	2026-05-20	disponible	\N	Fanta,Coca-Cola	bebida analcohólica carbonatada sabor naranja.	https://images.openfoodfacts.org/images/products/777/160/900/1455/front_es.34.400.jpg	\N	\N	\N	\N	80 %	2026-05-09	2026-05-12	#c0392b	2026-05-07 00:58:39.408676	2026-05-07 00:58:39.408676	3
\.


--
-- Name: alertas_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.alertas_id_seq', 9, true);


--
-- Name: almacenes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.almacenes_id_seq', 3, true);


--
-- Name: comunidades_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.comunidades_id_seq', 24, true);


--
-- Name: distribuciones_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.distribuciones_id_seq', 4, true);


--
-- Name: movimientos_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.movimientos_id_seq', 17, true);


--
-- Name: productos_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.productos_id_seq', 16, true);


--
-- Name: alertas alertas_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.alertas
    ADD CONSTRAINT alertas_pkey PRIMARY KEY (id);


--
-- Name: almacenes almacenes_nombre_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.almacenes
    ADD CONSTRAINT almacenes_nombre_key UNIQUE (nombre);


--
-- Name: almacenes almacenes_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.almacenes
    ADD CONSTRAINT almacenes_pkey PRIMARY KEY (id);


--
-- Name: comunidades comunidades_nombre_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.comunidades
    ADD CONSTRAINT comunidades_nombre_key UNIQUE (nombre);


--
-- Name: comunidades comunidades_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.comunidades
    ADD CONSTRAINT comunidades_pkey PRIMARY KEY (id);


--
-- Name: distribuciones distribuciones_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.distribuciones
    ADD CONSTRAINT distribuciones_pkey PRIMARY KEY (id);


--
-- Name: movimientos movimientos_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.movimientos
    ADD CONSTRAINT movimientos_pkey PRIMARY KEY (id);


--
-- Name: productos productos_nombre_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.productos
    ADD CONSTRAINT productos_nombre_key UNIQUE (nombre);


--
-- Name: productos productos_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.productos
    ADD CONSTRAINT productos_pkey PRIMARY KEY (id);


--
-- Name: idx_alertas_estado; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_alertas_estado ON public.alertas USING btree (estado);


--
-- Name: idx_alertas_producto_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_alertas_producto_id ON public.alertas USING btree (producto_id);


--
-- Name: idx_comunidades_estado; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_comunidades_estado ON public.comunidades USING btree (estado);


--
-- Name: idx_distribuciones_comunidad_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_distribuciones_comunidad_id ON public.distribuciones USING btree (comunidad_id);


--
-- Name: idx_distribuciones_producto_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_distribuciones_producto_id ON public.distribuciones USING btree (producto_id);


--
-- Name: idx_movimientos_fecha; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_movimientos_fecha ON public.movimientos USING btree (fecha_movimiento);


--
-- Name: idx_movimientos_producto_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_movimientos_producto_id ON public.movimientos USING btree (producto_id);


--
-- Name: idx_productos_categoria; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_productos_categoria ON public.productos USING btree (categoria);


--
-- Name: idx_productos_estado; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_productos_estado ON public.productos USING btree (estado);


--
-- Name: idx_productos_fecha_vencimiento; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_productos_fecha_vencimiento ON public.productos USING btree (fecha_vencimiento);


--
-- Name: alertas alertas_producto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.alertas
    ADD CONSTRAINT alertas_producto_id_fkey FOREIGN KEY (producto_id) REFERENCES public.productos(id) ON DELETE CASCADE;


--
-- Name: distribuciones distribuciones_comunidad_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.distribuciones
    ADD CONSTRAINT distribuciones_comunidad_id_fkey FOREIGN KEY (comunidad_id) REFERENCES public.comunidades(id) ON DELETE CASCADE;


--
-- Name: distribuciones distribuciones_producto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.distribuciones
    ADD CONSTRAINT distribuciones_producto_id_fkey FOREIGN KEY (producto_id) REFERENCES public.productos(id) ON DELETE CASCADE;


--
-- Name: movimientos movimientos_almacen_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.movimientos
    ADD CONSTRAINT movimientos_almacen_id_fkey FOREIGN KEY (almacen_id) REFERENCES public.almacenes(id);


--
-- Name: movimientos movimientos_producto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.movimientos
    ADD CONSTRAINT movimientos_producto_id_fkey FOREIGN KEY (producto_id) REFERENCES public.productos(id) ON DELETE CASCADE;


--
-- Name: productos productos_almacen_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.productos
    ADD CONSTRAINT productos_almacen_id_fkey FOREIGN KEY (almacen_id) REFERENCES public.almacenes(id);


--
-- PostgreSQL database dump complete
--

\unrestrict h4PJwjGJtRIjAwo38lHehWLC1S3MUy2e5tVA4EibkWpSAd2x1QPeRZgEuoNUhDd

