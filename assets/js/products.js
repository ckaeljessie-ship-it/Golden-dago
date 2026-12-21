// Catalogue de secours, affiché seulement si la base est injoignable.
// Les vrais prix et stocks se modifient dans l'espace admin.
const DEFAULT_PRODUCTS = [
  {
    "id": "prod-starter-12",
    "name": "Gold Starter 1-3 mois",
    "category": "Chiots & Sevrage",
    "price": 260000,
    "weight": "Sac 12 kg",
    "badge": "29/15",
    "inStock": true,
    "image": "https://francecroquettes.com/cdn/shop/files/Starter10kgMokupnoweightlightsize_af35d0a8-88c0-4391-aa55-8593c832c3d7_1080x.png?v=1784541440",
    "description": "Formule spéciale chienne allaitante et premiers mois de sevrage (1 à 3 mois). Facilement réhydratable."
  },
  {
    "id": "prod-mini-20",
    "name": "Gold MINI Chiot Junior 30/15",
    "category": "Chiots & Sevrage",
    "price": 370000,
    "weight": "Sac 20 kg",
    "badge": "30/15 Mini",
    "inStock": true,
    "image": "https://francecroquettes.com/cdn/shop/files/Gold_Mini_Chiot_Junior_30_15_no_weight_light_size_1080x.png?v=1784278655",
    "description": "Petite croquette adaptée aux mâchoires des chiots de petites races (3 à 15 mois). Haute digestibilité."
  },
  {
    "id": "prod-maxi-12",
    "name": "Gold MAXI Chiot Junior 30/15",
    "category": "Chiots & Sevrage",
    "price": 280000,
    "weight": "Sac 12 kg",
    "badge": "30/15 Maxi",
    "inStock": true,
    "image": "https://francecroquettes.com/cdn/shop/files/GoldMAXIChiotJunior30_15classicnoweightlightsize_1080x.png?v=1784539871",
    "description": "Enrichi en moule verte pour le cartilage et la croissance osseuse des chiots de moyennes et grandes races."
  },
  {
    "id": "prod-maxi-20",
    "name": "Gold MAXI Chiot Junior 30/15",
    "category": "Chiots & Sevrage",
    "price": 370000,
    "weight": "Sac 20 kg",
    "badge": "30/15 Maxi",
    "inStock": true,
    "image": "https://francecroquettes.com/cdn/shop/files/GoldMAXIChiotJunior30_15classicnoweightlightsize_1080x.png?v=1784539871",
    "description": "Enrichi en moule verte pour le cartilage et la croissance osseuse des chiots de moyennes et grandes races."
  },
  {
    "id": "prod-adult-premium-20",
    "name": "Gold Adult Premium 28/16",
    "category": "Adultes & Entretien",
    "price": 360000,
    "weight": "Sac 20 kg",
    "badge": "28/16 Volaille",
    "inStock": true,
    "image": "https://francecroquettes.com/cdn/shop/files/packshot_classic_v1_1080x.png?v=1784124621",
    "description": "Croquettes complètes à la volaille de premier choix. Équilibre parfait pour chiens adultes toutes races."
  },
  {
    "id": "prod-equilibre-20",
    "name": "Équilibre Adulte 25/10",
    "category": "Adultes & Entretien",
    "price": 290000,
    "weight": "Sac 20 kg",
    "badge": "25/10 Forme",
    "inStock": true,
    "image": "https://francecroquettes.com/cdn/shop/files/25_10_FC_no_weight_light_size_1080x.png?v=1784278962",
    "description": "Recette modérée en graisses assurant un transit optimal et le maintien de la silhouette chez l'adulte."
  },
  {
    "id": "prod-pro-vitality-10",
    "name": "Pro Vitality – Chats",
    "category": "Chats",
    "price": 280000,
    "weight": "Sac 10 kg",
    "badge": "Chat 40/19,6",
    "inStock": true,
    "image": "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=400&auto=format&fit=crop&q=80",
    "description": "Croquettes premium pour chats adultes, de la gamme France Croquettes. Formule 40/19,6 riche en protéines, de très haute qualité, pour soutenir la masse musculaire, l'énergie et la vitalité au quotidien. Réservé aux chats, ne convient pas aux chiens."
  },
  {
    "id": "prod-competition-20",
    "name": "Gold Competition",
    "category": "Sport & Haute Énergie",
    "price": 370000,
    "weight": "Sac 20 kg",
    "badge": "Compétition",
    "inStock": true,
    "image": "https://images.unsplash.com/photo-1568640347023-a616a30bc3bd?w=400&auto=format&fit=crop&q=80",
    "description": "Croquettes Gold Competition de France Croquettes pour chiens de compétition, sac de 20 kg."
  },
  {
    "id": "prod-sports-pro-20",
    "name": "Sports Pro 31/14",
    "category": "Sport & Haute Énergie",
    "price": 300000,
    "weight": "Sac 20 kg",
    "badge": "31/14 Actif",
    "inStock": true,
    "image": "https://francecroquettes.com/cdn/shop/files/01_SportsPro_31-14_classique_palet17mm_sans-poids_1080x.png?v=1788338820",
    "description": "Profil protéique supérieur pour chiens de travail, chiens musculeux, gardiens et forte endurance."
  },
  {
    "id": "prod-sport-energy-20",
    "name": "Sport Energy+ 32/16",
    "category": "Sport & Haute Énergie",
    "price": 360000,
    "weight": "Sac 20 kg",
    "badge": "32/16 Chasse",
    "inStock": true,
    "image": "https://francecroquettes.com/cdn/shop/files/Sport_Energy_32_16_classic_no_weight_light_size_1080x.png?v=1784278997",
    "description": "Densité énergétique maximale pour chiens de chasse et animaux sollicités sur des efforts continus."
  },
  {
    "id": "prod-huile-500",
    "name": "Huile Double Oméga Saumon & Morue",
    "category": "Compléments & Soins",
    "price": 100000,
    "weight": "Flacon 500 ml",
    "badge": "Oméga 3-6",
    "inStock": true,
    "image": "https://francecroquettes.com/cdn/shop/files/Packshot_feedf478-f436-469b-a5ed-802a7b800d5c_1080x.png?v=1774779616",
    "description": "Association d'huile de foie de morue et saumon riche en vitamines A, D et E. Éclat du poil et vitalité."
  },
  {
    "id": "prod-huile-1l",
    "name": "Huile Double Oméga Saumon & Morue",
    "category": "Compléments & Soins",
    "price": 160000,
    "weight": "Flacon 1 Litre",
    "badge": "Oméga 3-6",
    "inStock": true,
    "image": "https://francecroquettes.com/cdn/shop/files/Packshot_feedf478-f436-469b-a5ed-802a7b800d5c_1080x.png?v=1774779616",
    "description": "Association d'huile de foie de morue et saumon riche en vitamines A, D et E. Éclat du poil et vitalité."
  },
  {
    "id": "prod-x3-premium",
    "name": "X3 Premium - Articulations & Pelage",
    "category": "Compléments & Soins",
    "price": 140000,
    "weight": "Pot",
    "badge": "Articulations",
    "inStock": true,
    "image": "https://francecroquettes.com/cdn/shop/files/Packshot_1080x.png?v=1774778939",
    "description": "Poudre nutritive haute concentration pour la santé articulaire, la solidité des griffes et le confort cutané."
  },
  {
    "id": "prod-x5-muscle",
    "name": "X5 Muscle Power",
    "category": "Compléments & Soins",
    "price": 160000,
    "weight": "Pot",
    "badge": "Musculation",
    "inStock": true,
    "image": "https://francecroquettes.com/cdn/shop/files/Packshot_6b8aa7a6-56be-4690-9182-c4c38be631c4_1080x.png?v=1774779321",
    "description": "Booster de développement et de récupération musculaire pour chiens sportifs et de compétition."
  }
];
