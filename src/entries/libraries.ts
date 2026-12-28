import { C } from "../pen.ts";
import { button, inGroup } from "../wire.ts";

const library = inGroup("library", "Libraries and tools");
type Guide = [
  id: string,
  name: string,
  kind: string,
  want: string,
  what: string,
  choose: string,
  url: string,
  setup: string[],
  related: string,
];

const guides: Guide[] = [
  [
    "shadcn",
    "shadcn/ui",
    "Editable components",
    "components my agent can edit",
    "The CLI puts component source in your app. You can change the markup and theme, and you review upstream changes yourself.",
    "Choose it for a custom React app with shared components. Initialize once, add only the parts you need, then edit the local files.",
    "https://ui.shadcn.com/docs/installation/vite",
    ["npx shadcn@latest init", "npx shadcn@latest add dialog button"],
    "radix",
  ],
  [
    "tailwind",
    "Tailwind CSS",
    "Utility CSS",
    "style elements with classes",
    "Small classes describe layout, spacing, type and color. A compiler creates the stylesheet. Interactive behavior comes from your components.",
    "Choose it for consistent styling across components. With Vite, register tailwindcss() from @tailwindcss/vite in plugins and import tailwindcss in the main CSS file.",
    "https://tailwindcss.com/docs/installation/using-vite",
    ["npm install tailwindcss @tailwindcss/vite"],
    "daisyui",
  ],
  [
    "radix",
    "Radix UI",
    "Unstyled primitives",
    "handle focus and keyboard navigation",
    "React primitives provide behavior such as modal focus management, dismissal and keyboard interaction. You supply the presentation.",
    "Choose it when you already have a visual system and need accessible interactions. Compose Dialog.Root, Trigger, Portal, Content and Title. Test Tab and Escape.",
    "https://www.radix-ui.com/primitives/docs/overview/getting-started",
    ["npm install radix-ui"],
    "base-ui",
  ],
  [
    "base-ui",
    "Base UI",
    "Headless React components",
    "build a custom combobox",
    "Unstyled React components expose parts and state so you can control how each interaction looks.",
    "Choose it when you want to compose custom controls. Import Combobox from @base-ui/react/combobox and style its input, popup and items, including highlighted and disabled states.",
    "https://base-ui.com/react/overview/quick-start",
    ["npm install @base-ui/react"],
    "radix",
  ],
  [
    "material-ui",
    "Material UI",
    "MUI",
    "ready made React dashboard",
    "A React component package with Material Design styling, configurable through a theme. Updates come through the package manager.",
    "Choose it when Material defaults suit the product. Start with Button and Dialog from @mui/material. Use ThemeProvider to share color, spacing and type.",
    "https://mui.com/material-ui/getting-started/installation/",
    ["npm install @mui/material @emotion/react @emotion/styled"],
    "shadcn",
  ],
  [
    "daisyui",
    "daisyUI",
    "Tailwind component classes",
    "theme a button with one class",
    "A Tailwind plugin gives names like btn and btn-primary to groups of styles. You still own markup and behavior.",
    'Choose it for quick themed HTML. With Tailwind installed, put @plugin "daisyui" after the Tailwind import in CSS, then apply component classes.',
    "https://daisyui.com/docs/install/",
    ["npm install -D daisyui@latest"],
    "tailwind",
  ],
  [
    "21st-dev",
    "21st.dev",
    "Community catalog",
    "find landing page inspiration",
    "Browse components by different creators. Each listing has its own code, dependencies and usage terms.",
    "Choose it to explore alternatives. Open a listing, check its license and dependencies, then use that listing’s installation instructions and adapt its tokens and keyboard behavior.",
    "https://21st.dev/community/components",
    [],
    "shadcn",
  ],
];

export const libraries = guides.map(([id, name, kind, want, what, choose, url, setup, related]) =>
  library({
    id,
    name,
    aka: [kind],
    say: [want, "when to use " + name, "install " + name],
    is: what,
    build: choose,
    setup,
    still: true,
    links: [["21st-dev" === id ? "Browse components" : "Official setup guide", url]],
    prompt: () =>
      `Use ${name} where it fits the existing stack. ${choose} Check the current instructions at ${url} and reuse existing dependencies.`,
    near: [[related, "Compare who supplies the styling and who maintains the component code."]],
    draw(g) {
      g.fill(C.tint);
      g.text(name, 20, 26, 18, C.ink, "left", 700);
      if (id === "21st-dev") {
        for (let i = 0; i < 3; i++) {
          const x = 17 + i * 98;
          g.card(x, 53, 90, 122, 6);
          g.box(x + 8, 62, 74, 53, 4, [C.ink, C.accent, C.selected][i]!);
          g.lines(x + 8, 125, [68, 45], C.line, 9, 4);
          button(g, x + 8, 147, 48, ["Hero", "Card", "Grid"][i]!);
        }
      } else if (id === "tailwind" || id === "daisyui") {
        const utility = id === "tailwind";
        g.box(18, 50, 284, 53, 6, C.night);
        g.text(utility ? "px-4  py-2  rounded-lg" : "btn  btn-primary", 160, 77, 15, C.hot, "center");
        g.box(159, 103, 2, 26, 1, C.accent);
        g.box(102, 129, 116, 39, utility ? 8 : 18, C.accent);
        g.text("Continue", 160, 149, 14, C.paper, "center");
      } else if (id === "base-ui") {
        g.card(45, 45, 230, 36);
        g.text("Se|", 58, 64, 14);
        g.card(45, 86, 230, 98);
        ["Seattle", "Seoul", "Seville"].forEach((city, i) => {
          if (i === 1) g.box(50, 120, 220, 28, 5, C.selected);
          g.text(city, 60, 104 + i * 30, 13);
        });
        g.text("Enter", 227, 134, 11, C.accent);
      } else {
        const mui = id === "material-ui",
          bare = id === "radix";
        g.card(29, 49, 262, 128, mui ? 24 : 8);
        g.text("Leave this page?", 46, 76, 16);
        g.text("You have unsaved changes.", 46, 101, 12, C.mute);
        g.text(mui ? "STAY" : "Stay", 167, 145, 12, C.accent, "center");
        if (bare) {
          g.frame(198, 130, 72, 30, 4, C.accent, 2);
          g.text("Leave", 234, 145, 12, C.ink, "center");
          g.text("Tab →", 47, 145, 12, C.mute);
        } else {
          g.box(198, 130, 72, 30, mui ? 15 : 5, mui ? C.selected : C.ink);
          g.text(mui ? "LEAVE" : "Leave", 234, 145, 11, mui ? C.ink : C.paper, "center");
        }
      }
    },
  }),
);
