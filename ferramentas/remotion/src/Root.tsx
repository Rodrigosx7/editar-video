import { Composition } from "remotion";
import { TextoTeste } from "./TextoTeste";
import { Promo, PROMO_FRAMES } from "./Promo";
import { Muse, MUSE_FRAMES } from "./Muse";
import { Top5, TOP5_FRAMES } from "./Top5";
import { Duet, DUET_FRAMES } from "./Duet";
import { EletricaAula1, ELETRICA1_FRAMES } from "./EletricaAula1";
import { EletricaAula2, ELETRICA2_FRAMES } from "./EletricaAula2";
import { EletricaInterruptor, INTERRUPTOR_FRAMES } from "./EletricaInterruptor";
import { EletricaAula3, AULA3_FRAMES } from "./EletricaAula3";
import { EletricaAula4, AULA4_FRAMES } from "./EletricaAula4";
import { EletricaAula5, AULA5_FRAMES } from "./EletricaAula5";
import { EletricaAula6, AULA6_FRAMES } from "./EletricaAula6";

// Cada vídeo ganha sua composição aqui (ver exemplos/remotion/ para composições completas).
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="TextoTeste" component={TextoTeste} durationInFrames={60} fps={30} width={1080} height={1920}
        defaultProps={{ texto: "Tecnologia que impulsiona resultados", destaque: "impulsiona", fundo: true }} />
      <Composition id="Duet" component={Duet} durationInFrames={DUET_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Top5" component={Top5} durationInFrames={TOP5_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Muse" component={Muse} durationInFrames={MUSE_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EletricaAula1" component={EletricaAula1} durationInFrames={ELETRICA1_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EletricaAula2" component={EletricaAula2} durationInFrames={ELETRICA2_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EletricaAula3" component={EletricaAula3} durationInFrames={AULA3_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EletricaAula4" component={EletricaAula4} durationInFrames={AULA4_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EletricaAula5" component={EletricaAula5} durationInFrames={AULA5_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EletricaAula6" component={EletricaAula6} durationInFrames={AULA6_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EletricaInterruptor" component={EletricaInterruptor} durationInFrames={INTERRUPTOR_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Promo"component={Promo} durationInFrames={PROMO_FRAMES} fps={30} width={1080} height={1920} />
    </>
  );
};
