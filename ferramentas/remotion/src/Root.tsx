import { Composition } from "remotion";
import { TextoTeste } from "./TextoTeste";

// Cada vídeo ganha sua composição aqui (ver exemplos/remotion/ para composições completas).
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="TextoTeste" component={TextoTeste} durationInFrames={60} fps={30} width={1080} height={1920}
        defaultProps={{ texto: "Tecnologia que impulsiona resultados", destaque: "impulsiona", fundo: true }} />
    </>
  );
};
