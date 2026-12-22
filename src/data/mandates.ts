export type MandateSlug =
  | "betancur-1982"
  | "barco-1986"
  | "gaviria-1990"
  | "samper-1994"
  | "pastrana-1998"
  | "uribe-2002"
  | "uribe-2006"
  | "santos-2010"
  | "santos-2014"
  | "duque-2018"
  | "petro-2022"
  | "espriella-2026";

export interface MandateSummary {
  slug: MandateSlug;
  name: string;
  shortName: string;
  period: string;
  inaugurationDate: string;
  handoverDate: string | null;
  isIncumbent: boolean;
  silhouetteVariant: "a" | "b" | "c";
  portraitSrc: string;
  avatarSrc?: string;
  winAvatarSrc?: string;
  party: string;
}

export const MANDATES: MandateSummary[] = [
  {
    slug: "betancur-1982",
    name: "Belisario Betancur",
    shortName: "Betancur",
    period: "1982 – 1986",
    inaugurationDate: "1982-08-07",
    handoverDate: "1986-08-07",
    isIncumbent: false,
    silhouetteVariant: "a",
    portraitSrc: "/portraits/betancur.jpg",
    avatarSrc: "/avatars/betancur.png",
    party: "Partido Conservador",
  },
  {
    slug: "barco-1986",
    name: "Virgilio Barco",
    shortName: "Barco",
    period: "1986 – 1990",
    inaugurationDate: "1986-08-07",
    handoverDate: "1990-08-07",
    isIncumbent: false,
    silhouetteVariant: "b",
    portraitSrc: "/portraits/barco.jpg",
    avatarSrc: "/avatars/barco.png",
    party: "Partido Liberal",
  },
  {
    slug: "gaviria-1990",
    name: "César Gaviria",
    shortName: "Gaviria",
    period: "1990 – 1994",
    inaugurationDate: "1990-08-07",
    handoverDate: "1994-08-07",
    isIncumbent: false,
    silhouetteVariant: "c",
    portraitSrc: "/portraits/gaviria.jpg",
    avatarSrc: "/avatars/gaviria.png",
    party: "Partido Liberal",
  },
  {
    slug: "samper-1994",
    name: "Ernesto Samper",
    shortName: "Samper",
    period: "1994 – 1998",
    inaugurationDate: "1994-08-07",
    handoverDate: "1998-08-07",
    isIncumbent: false,
    silhouetteVariant: "a",
    portraitSrc: "/portraits/samper.jpg",
    avatarSrc: "/avatars/samper.png",
    party: "Partido Liberal",
  },
  {
    slug: "pastrana-1998",
    name: "Andrés Pastrana",
    shortName: "Pastrana",
    period: "1998 – 2002",
    inaugurationDate: "1998-08-07",
    handoverDate: "2002-08-07",
    isIncumbent: false,
    silhouetteVariant: "b",
    portraitSrc: "/portraits/pastrana.jpg",
    avatarSrc: "/avatars/pastrana.png",
    party: "Gran Alianza por el Cambio",
  },
  {
    slug: "uribe-2002",
    name: "Álvaro Uribe I",
    shortName: "Uribe I",
    period: "2002 – 2006",
    inaugurationDate: "2002-08-07",
    handoverDate: "2006-08-07",
    isIncumbent: false,
    silhouetteVariant: "c",
    portraitSrc: "/portraits/uribe.jpg",
    avatarSrc: "/avatars/uribe.png",
    winAvatarSrc: "/wins-avatars/uribe.png",
    party: "Primero Colombia",
  },
  {
    slug: "uribe-2006",
    name: "Álvaro Uribe II",
    shortName: "Uribe II",
    period: "2006 – 2010",
    inaugurationDate: "2006-08-07",
    handoverDate: "2010-08-07",
    isIncumbent: false,
    silhouetteVariant: "c",
    portraitSrc: "/portraits/uribe.jpg",
    avatarSrc: "/avatars/uribe.png",
    winAvatarSrc: "/wins-avatars/uribe.png",
    party: "Primero Colombia",
  },
  {
    slug: "santos-2010",
    name: "Juan Manuel Santos I",
    shortName: "Santos I",
    period: "2010 – 2014",
    inaugurationDate: "2010-08-07",
    handoverDate: "2014-08-07",
    isIncumbent: false,
    silhouetteVariant: "a",
    portraitSrc: "/portraits/santos.jpeg",
    avatarSrc: "/avatars/santos.png",
    party: "Partido de la U",
  },
  {
    slug: "santos-2014",
    name: "Juan Manuel Santos II",
    shortName: "Santos II",
    period: "2014 – 2018",
    inaugurationDate: "2014-08-07",
    handoverDate: "2018-08-07",
    isIncumbent: false,
    silhouetteVariant: "a",
    portraitSrc: "/portraits/santos.jpeg",
    avatarSrc: "/avatars/santos.png",
    party: "Unidad Nacional",
  },
  {
    slug: "duque-2018",
    name: "Iván Duque",
    shortName: "Duque",
    period: "2018 – 2022",
    inaugurationDate: "2018-08-07",
    handoverDate: "2022-08-07",
    isIncumbent: false,
    silhouetteVariant: "b",
    portraitSrc: "/portraits/duque.jpg",
    avatarSrc: "/avatars/duque.png",
    party: "Centro Democrático",
  },
  {
    slug: "petro-2022",
    name: "Gustavo Petro",
    shortName: "Petro",
    period: "2022 – 2026",
    inaugurationDate: "2022-08-07",
    handoverDate: "2026-08-07",
    isIncumbent: false,
    silhouetteVariant: "c",
    portraitSrc: "/portraits/petro.jpg",
    avatarSrc: "/avatars/petro.png",
    winAvatarSrc: "/wins-avatars/petro.png",
    party: "Pacto Histórico",
  },
  {
    slug: "espriella-2026",
    name: "Abelardo de la Espriella",
    shortName: "De la Espriella",
    period: "2026 – presente",
    inaugurationDate: "2026-08-07",
    handoverDate: null,
    isIncumbent: true,
    silhouetteVariant: "b",
    portraitSrc: "/portraits/espriella.jpg",
    avatarSrc: "/avatars/espriella.png",
    party: "Defensores de la Patria",
  },
];

export function getChampionAvatarSrc(mandate: MandateSummary): string {
  return mandate.avatarSrc ?? mandate.portraitSrc;
}

export function getMandateBySlug(slug: string): MandateSummary | undefined {
  return MANDATES.find((m) => m.slug === slug);
}
