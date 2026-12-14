import { platforms, type Platform } from "./i18n";
import latest from "./latest-release.json";

// O instalador de cada sistema na última versão. O nome do arquivo leva o
// número da versão (`bando_0.2.6_aarch64.dmg`), então não há link fixo que
// sirva. O `latest-release.json` é escrito e commitado pelo passo Publicar da
// CI do bando a cada release, e a tag do release cai nesse commit. O GitHub
// Pages identifica cada publicação pelo commit: um release com commit próprio
// é o que faz o site mudar. Ler o arquivo, e não a API, tira a rede do build.
const RELEASE_DOWNLOADS = "https://github.com/databando/bando/releases/download/";

/**
 * O link de cada sistema. Um arquivo sem a versão, ou sem um link de algum
 * sistema dentro do release que ele nomeia, derruba o build: um site com um
 * botão para lugar nenhum não vai ao ar.
 */
export function latestDownloads(): Record<Platform, string> {
  const { version, tag, downloads } = latest as {
    version?: string;
    tag?: string;
    downloads?: Partial<Record<Platform, string>>;
  };
  if (!version || tag !== `v${version}`) {
    throw new Error(`latest-release.json: a versão (${version}) e a tag (${tag}) não batem`);
  }
  const prefix = `${RELEASE_DOWNLOADS}${tag}/`;
  const links = {} as Record<Platform, string>;
  for (const { id } of platforms) {
    const link = downloads?.[id];
    if (!link?.startsWith(prefix) || link.length === prefix.length) {
      throw new Error(`latest-release.json: o link de ${id} (${link}) não é um arquivo do release ${tag}`);
    }
    links[id] = link;
  }
  return links;
}
