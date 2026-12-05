# DS Theme Studio · [ds.oprimo.dev](https://ds.oprimo.dev)

Gerador de temas para o **menu estilo DSi do [TWiLight Menu++](https://github.com/DS-Homebrew/TWiLightMenu)**.
Escolha as cores, envie um papel de parede e um logo, veja as duas telas do console ao vivo e baixe um `.zip` que vai direto para o cartão SD.

Tudo roda no navegador: nenhuma imagem sai do seu computador.

## Como instalar o tema no cartão SD

1. Baixe o `.zip` no site e descompacte.
2. Copie a pasta **`_nds`** para a **raiz do cartão SD**. Ela se junta à `_nds` que já existe; nada é apagado.
   O tema fica em `_nds/TWiLightMenu/dsimenu/themes/<NomeDoTema>/`.
3. No console, com o TWiLight Menu++ usando o tema **Nintendo DSi**, abra
   **Configurações › Ajustes de interface › Tema Personalizado** (tela "Seleção de tema: DSi Menu")
   e escolha o seu tema com **A**.

Para remover, apague a pasta do tema em `_nds/TWiLightMenu/dsimenu/themes/`.

## O que vai no .zip

```
_nds/TWiLightMenu/dsimenu/themes/<Nome>/
├─ theme.ini                   cores da fonte (título e data/hora) + layout padrão
├─ grf/bubble.bmp              ponta do balão de título, nas cores do tema
└─ background/
   ├─ top.png                  tela de cima (área da foto em magenta)
   ├─ bottom.png               tela de baixo, com o logo
   ├─ bottom_bubble.png        tela de baixo com o balão de título
   └─ bottom_moving.png        tela de baixo ao mover um ícone
LEIA-ME.txt
```

Tudo o que o tema não traz (ícones, bateria, botões L/R, fonte…) vem do tema branco de fábrica.

## Detalhes do formato

Conferido no código do TWiLight Menu++ (`romsel_dsimenutheme/arm9/source/graphics/Texture.cpp` e `themefilenames.h`):

- Para cada arquivo, o menu tenta `.grf`, depois `.png`, depois `.bmp`. PNGs são lidos com lodepng; só pixels com alpha `0xFF` são usados, e cada canal vira 5 bits (`valor >> 3`). Por isso a prévia e a exportação já saem **quantizadas em RGB555**, opacas.
- **Magenta `#FF00FF`** é transparente. No `top.png`, o retângulo **(24,24)–(231,179)** fica magenta: é onde a foto do usuário aparece. Pixels fora dessa área que cairiam em magenta são deslocados um degrau no verde.
- Respeitamos o layout do tema "dark" de fábrica: faixa de status em y 0–18, balão em (7,7)–(248,76) com a ponta em x≈122–133, caixa de mover em (107,24)–(149,66), quadradinhos em (52,114), (128,114), (204,114) e barra inferior a partir de y=170 (botões L/R em y=172).
- O jogo desenha a ponta do balão como um sprite de 11×8 em (122,80). Por isso exportamos `grf/bubble.bmp` (BMP de 4 bits, índice 0 transparente) com os mesmos pixels do fundo; sem ele a ponta cinza do tema branco aparece por cima.
- `theme.ini` segue o exemplo `dsimenu_theme_examples/dsi/dark/theme.ini`. As cores de fonte são **BGR555 com o bit 15 ligado** (`0x8000` = preto). `FontPalette1..4` é o título no balão e `FontPaletteDateTime1..4` é a data/hora: 1 = transparente, 2 = mais perto do fundo, 4 = cor principal. Os tons 2 e 3 são misturas entre o texto e o fundo.

## Desenvolvimento

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # tsc + vite build em dist/
npm run check:zip -- MeuTema-twilight-dsi.zip   # valida um zip exportado
```

Stack: TypeScript + Vite, sem framework e sem backend. O zip é montado com [fflate](https://github.com/101arrowz/fflate).

```
src/
├─ ds/color.ts      RGB555, BGR555 e quantização
├─ ds/layout.ts     geometria das telas do menu DSi
├─ ds/bmp4.ts       encoder de BMP 4 bits (sprites)
├─ render.ts        desenha as 4 telas em canvas 256×192
├─ bubbleSprite.ts  gera grf/bubble.bmp
├─ themeIni.ts      gera o theme.ini
├─ exportZip.ts     monta o .zip
├─ presets.ts       Primo, Meia-noite, Limão, Oceano
└─ ui/              prévia, cores, estilo, imagens, exportação
```

## Deploy

Site estático na Vercel (`vercel.json`), como os outros `*.oprimo.dev`.

---

Feito por [oprimo.dev](https://oprimo.dev). Não é afiliado à Nintendo nem ao projeto TWiLight Menu++.
