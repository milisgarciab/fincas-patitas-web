import { Escena, LetreroMadera, VacaYCerdo } from './EscenaGranja'

export default function BannerCatalogos() {
  return (
    <section className="relative rounded-3xl overflow-hidden shadow-sm min-h-[250px] flex items-start p-6 sm:p-8">
      <Escena
        id="ca"
        alto={250}
        sol={[540, 66]}
        brillos={[
          [440, 36],
          [690, 30],
          [850, 84],
        ]}
        cerca={[640, 370]}
        flores={[
          [70, '#fff'],
          [300, '#fff'],
          [470, '#ffb74d'],
          [600, '#fff'],
          [985, '#fff'],
        ]}
        corazones={[
          [848, 96],
          [960, 104],
        ]}
      >
        <VacaYCerdo alto={250} vacaX={700} cerdoX={860} />
      </Escena>

      <LetreroMadera
        postes
        titulo="Catálogos"
        subtitulo="Listas que usan los animales y el inventario"
      />
    </section>
  )
}