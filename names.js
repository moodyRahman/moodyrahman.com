// names a palette after what it looks like. everything is picked with the palette's
// own random generator, so the same seed gets the same name.

// longest name that still sits comfortably in the button on a phone
const MAX_LENGTH = 32;

// words for each color family, split by whether the color itself reads as dark or light,
// since dark orange is brown and light red is pink. `until` is the last OKLCH hue in the family.
const FAMILIES = [
    { until: 15, dark: ["mulberry", "beetroot", "wine", "garnet"], light: ["bubblegum", "peony", "flamingo", "taffy"] },
    { until: 45, dark: ["brick", "ember", "cherry", "lava"], light: ["salmon", "guava", "coral", "grapefruit"] },
    { until: 80, dark: ["espresso", "rust", "chestnut", "molasses"], light: ["apricot", "tangerine", "peach", "papaya"] },
    { until: 115, dark: ["olive", "bronze", "kelp", "tobacco"], light: ["butter", "banana", "custard", "lemonade"] },
    { until: 170, dark: ["pine", "moss", "jungle", "basil"], light: ["pistachio", "matcha", "melon", "mint"] },
    { until: 220, dark: ["lagoon", "spruce", "deep sea", "mallard"], light: ["glacier", "seafoam", "pool", "sea glass"] },
    { until: 285, dark: ["ink", "cobalt", "denim", "sapphire"], light: ["cornflower", "sky", "bluebell", "frost"] },
    { until: 340, dark: ["plum", "eggplant", "amethyst", "nightshade"], light: ["lilac", "lavender", "wisteria", "orchid"] },
    { until: 360, dark: ["mulberry", "beetroot", "wine", "garnet"], light: ["bubblegum", "peony", "flamingo", "taffy"] },
];
// colors with barely any chroma
const GRAYS = {
    dark: ["charcoal", "obsidian", "graphite", "soot"],
    light: ["porcelain", "oatmeal", "chalk", "linen"],
};

const ADJECTIVES = {
    darkMuted: ["drowsy", "smoky", "brooding", "hushed", "velvet", "nocturnal", "moody", "secretive"],
    darkVivid: ["feral", "electric", "molten", "haunted", "radioactive", "unhinged", "neon", "forbidden"],
    lightMuted: ["faded", "dusty", "sleepy", "foggy", "powdered", "gentle", "vintage", "bashful"],
    lightVivid: ["sugary", "loud", "sunny", "fizzy", "juicy", "rowdy", "glossy", "shameless"],
};

const THINGS = {
    dark: ["arcade", "alley", "basement", "rooftop", "motel", "subway", "seance", "mixtape", "boxing gym", "bodega"],
    light: ["picnic", "diner", "laundromat", "boardwalk", "greenhouse", "skate park", "kitchen", "postcard", "yard sale", "bakery"],
};
const TIMES = {
    dark: ["at midnight", "after dark", "at 3am", "on the night shift", "during a blackout", "on the last train"],
    light: ["at noon", "before coffee", "in july", "on a day off", "after the rain", "on sunday morning"],
};
const TWISTS = ["but make it weird", "but like, in a nice way", "with a grudge", "on purpose", "no notes", "allegedly"];

// each shape gets the background word (bg), the accent word (ac) and the mood.
// repeating a shape makes it come up more often.
const SHAPES = [
    ({ adj, bg }) => `${adj} ${bg}`,
    ({ adj, bg }) => `${adj} ${bg}`,
    ({ adj, ac, thing }) => `${adj} ${ac} ${thing}`,
    ({ bg, ac }) => `${bg} & ${ac}`,
    ({ bg, ac }) => `${ac} on ${bg}`,
    ({ bg, time }) => `${bg} ${time}`,
    ({ ac, thing }) => `${ac} ${thing}`,
    ({ adj, thing }) => `${adj} ${thing}`,
    ({ bg, twist }) => `${bg}, ${twist}`,
];

// bg and accent are { L, C, H } in OKLCH
export const nameFor = (random, bg, accent) => {
    const pick = (list) => list[Math.floor(random() * list.length)];
    const wordsFor = ({ L, C, H }) => {
        const shade = L < 0.6 ? "dark" : "light";
        return C < 0.035 ? GRAYS[shade] : FAMILIES.find(f => H <= f.until)[shade];
    };

    const shade = bg.L < 0.6 ? "dark" : "light";
    const vivid = Math.max(bg.C, accent.C) > 0.1;

    let name;
    do {
        const first = pick(wordsFor(bg));
        const words = {
            adj: pick(ADJECTIVES[shade + (vivid ? "Vivid" : "Muted")]),
            bg: first,
            // both colors can be in the same family, so don't say the same word twice
            ac: pick(wordsFor(accent).filter(word => word !== first)),
            thing: pick(THINGS[shade]),
            time: pick(TIMES[shade]),
            twist: pick(TWISTS),
        };
        name = pick(SHAPES)(words);
    } while (name.length > MAX_LENGTH);
    return name;
};
