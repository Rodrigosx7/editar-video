import { Composition } from "remotion";
import { TextoTeste } from "./TextoTeste";
import { Promo, PROMO_FRAMES } from "./Promo";
import { Muse, MUSE_FRAMES } from "./Muse";
import { Top5, TOP5_FRAMES } from "./Top5";
import { Duet, DUET_FRAMES } from "./Duet";

// Cada vídeo ganha sua composição aqui (ver exemplos/remotion/ para composições completas).
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="TextoTeste" component={TextoTeste} durationInFrames={60} fps={30} width={1080} height={1920}
        defaultProps={{ texto: "Tecnologia que impulsiona resultados", destaque: "impulsiona", fundo: true }} />
      <Composition id="Duet" component={Duet} durationInFrames={DUET_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Top5" component={Top5} durationInFrames={TOP5_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Muse" component={Muse} durationInFrames={MUSE_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Promo"component={Promo} durationInFrames={PROMO_FRAMES} fps={30} width={1080} height={1920} />
    </>
  );
};
