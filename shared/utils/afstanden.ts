export const AFSTANDEN = [100, 300, 500, 1000, 1500, 3000, 5000, 10000] as const

/** Sneller dan 5 seconden per 100 m kan niemand; dan is er waarschijnlijk iets verkeerd getypt. In honderdsten. */
export const snelste = (afstand: number) => afstand * 5
