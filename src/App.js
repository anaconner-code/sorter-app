import { useState, useEffect, useRef } from 'react'
import { supabase } from './supabase'
import WeatherCard from './WeatherCard'

const CATS = ["Today","This Week","Calls","Work","Errands","HEB","Amazon","Home & Garden","Family Plans","Restaurant","Recipes","Upcoming"]

const SEED_TASKS = [
  {text:"Return library books",cat:"Today"},
  {text:"Make chicken strips",cat:"Today"},
  {text:"Clean out the hall closet",cat:"Today"},
  {text:"Call the dentist to reschedule",cat:"Calls"},
  {text:"Call the plumber about the kitchen sink",cat:"Calls"},
  {text:"Do some work setup and catch up",cat:"Work"},
  {text:"Dry cleaners: drop off pants",cat:"Errands"},
  {text:"Drop off donations",cat:"Errands"},
  {text:"Get cash",cat:"Errands"},
  {text:"Schedule time to review the monthly budget",cat:"Upcoming"},
  {text:"Book the summer vacation rental",cat:"Upcoming"},
  {text:"Yogurt",cat:"HEB"},
  {text:"Laundry pods",cat:"HEB"},
  {text:"Cheese sticks",cat:"HEB"},
  {text:"Toilet paper",cat:"HEB"},
  {text:"Phone charging cable",cat:"Amazon"},
  {text:"Research a stand-up weed puller (no bending!)",cat:"Home & Garden"},
  {text:"Plant spring flowers",cat:"Home & Garden"},
  {text:"Plan the neighborhood potluck",cat:"Family Plans"},
]

const SEED_SESSIONS = [
  {text:"Prepare meal plan + grocery list"},
  {text:"Full Gemini → Claude migration"},
  {text:"Plan a weekly chore chart"},
  {text:"Organize Christmas files"},
  {text:"Build a holiday savings plan"},
]

// ── Header quotes ───────────────────────────────────────────────────
// These replace the old "X open" count in the header. One is picked at
// random each time the app loads (see `quote` in the component below).
// Every quote here was checked against the author's actual published
// work — none of the famous-but-fake internet misattributions (e.g. the
// "people don't stop chasing dreams" lines wrongly pinned on García
// Márquez, or "preach the gospel, use words if necessary" wrongly pinned
// on St. Francis) made the cut. If you add your own, keep that bar.
// Where a popular fake exists for an author who IS in this list, the
// rejected line is named in that author's comment block so nobody
// "helpfully" adds it back later.
//
// This is the DEFAULT set. During autumn (Sept–Nov) the app swaps in
// AUTUMN_QUOTES below instead — see the "Seasonal theme" section.
const DEFAULT_QUOTES = [
  // Anne Lamott
  { text: "You own everything that happened to you. Tell your stories.", author: "Anne Lamott" },
  { text: "Almost everything will work again if you unplug it for a few minutes — including you.", author: "Anne Lamott" },
  { text: "Perfectionism is the voice of the oppressor, the enemy of the people.", author: "Anne Lamott" },
  { text: "Lighthouses don't go running all over an island looking for boats to save; they just stand there shining.", author: "Anne Lamott" },
  { text: "Hope begins in the dark, the stubborn hope that if you just show up and try to do the right thing, the dawn will come.", author: "Anne Lamott" },

  // Oscar Wilde
  { text: "We are all in the gutter, but some of us are looking at the stars.", author: "Oscar Wilde" },
  { text: "I can resist everything except temptation.", author: "Oscar Wilde" },
  { text: "The truth is rarely pure and never simple.", author: "Oscar Wilde" },
  { text: "Experience is simply the name we give our mistakes.", author: "Oscar Wilde" },

  // John Kennedy Toole (A Confederacy of Dunces)
  { text: "I am at the moment writing a lengthy indictment against our century.", author: "John Kennedy Toole" },
  { text: "With the breakdown of the Medieval system, the gods of Chaos, Lunacy, and Bad Taste gained ascendancy.", author: "John Kennedy Toole" },

  // Miguel de Unamuno
  { original: "La fe que no duda es fe muerta.", text: "Faith which does not doubt is dead faith.", author: "Miguel de Unamuno" },
  { original: "Caer en un hábito es empezar a dejar de ser.", text: "To fall into a habit is to begin to cease to be.", author: "Miguel de Unamuno" },
  { original: "La ciencia es un cementerio de ideas muertas.", text: "Science is a cemetery of dead ideas.", author: "Miguel de Unamuno" },
  { original: "Sólo el sufrimiento nos hace personas.", text: "It is only suffering that makes us persons.", author: "Miguel de Unamuno" },

  // Gabriel García Márquez
  { original: "Siempre queda algo que amar.", text: "There is always something left to love.", author: "Gabriel García Márquez" },
  { original: "Me basta con estar seguro de que tú y yo existimos en este momento.", text: "It's enough for me to be sure that you and I exist at this moment.", author: "Gabriel García Márquez" },
  // No `original` on the next one — I couldn't confirm the exact Spanish
  // wording, and guessing at it would break the no-fabrication rule above.
  { text: "The only regret I will have in dying is if it is not for love.", author: "Gabriel García Márquez" },

  // Mary Karr
  { text: "A dysfunctional family is any family with more than one person in it.", author: "Mary Karr" },
  { text: "Each great memoir lives or dies based 100 percent on voice.", author: "Mary Karr" },

  // Julia Cameron (The Artist's Way)
  { text: "Art is not about thinking something up. It is the opposite — getting something down.", author: "Julia Cameron" },
  { text: "Creativity requires faith. Faith requires that we relinquish control.", author: "Julia Cameron" },
  { text: "Treating yourself like a precious object will make you strong.", author: "Julia Cameron" },

  // Catholic saints
  { text: "You have made us for yourself, O Lord, and our heart is restless until it rests in you.", author: "St. Augustine" },
  { text: "Faith is to believe what you do not see; the reward of this faith is to see what you believe.", author: "St. Augustine" },
  { original: "Nada te turbe, nada te espante; todo se pasa, Dios no se muda.", text: "Let nothing disturb you. All things pass; God never changes.", author: "St. Teresa of Ávila" },
  { original: "A la tarde te examinarán en el amor.", text: "In the evening of life, we will be judged on love alone.", author: "St. John of the Cross" },
  { text: "Pray, hope, and don't worry.", author: "St. Padre Pio" },
  { text: "Not all of us can do great things. But we can do small things with great love.", author: "St. Teresa of Calcutta" },
  { text: "Have patience with all things, but first of all with yourself.", author: "St. Francis de Sales" },
  { text: "All the way to heaven is heaven, because Jesus said, 'I am the way.'", author: "St. Catherine of Siena" },
  { text: "Go forth and set the world on fire.", author: "St. Ignatius of Loyola" },

  // St. Francis of Assisi — sourced ONLY to his authenticated writings
  // (the Canticle of the Creatures and the Admonitions). Deliberately
  // excluded, because none of these are actually his: "preach the gospel,
  // use words if necessary" (no source in any medieval text), the Peace
  // Prayer "make me an instrument of your peace" (anonymous French prayer,
  // first printed 1912), and "start by doing what's necessary… suddenly
  // you are doing the impossible."
  // The Canticle is Umbrian; the Admonitions are Latin — hence the two
  // different original languages sitting under the same author.
  { original: "Laudato si', mi' Signore, cum tucte le Tue creature, spetialmente messor lo frate Sole, lo qual è iorno, et allumini noi per lui.", text: "Praised be You, my Lord, with all Your creatures, especially Sir Brother Sun, who is the day, and through whom You give us light.", author: "St. Francis of Assisi" },
  { original: "Quantum est homo coram Deo, tantum est et non plus.", text: "What a man is before God, that he is and nothing more.", author: "St. Francis of Assisi" },
  { original: "Ubi caritas est et sapientia, ibi nec timor nec ignorantia.", text: "Where there is charity and wisdom, there is neither fear nor ignorance.", author: "St. Francis of Assisi" },
  { original: "Ubi patientia et humilitas, ibi nec ira nec turbatio.", text: "Where there is patience and humility, there is neither anger nor disturbance.", author: "St. Francis of Assisi" },

  // Isaac Asimov
  // Skipped the famous "not 'Eureka!' but 'That's funny…'" line — it's
  // pinned on him everywhere but has never been traced to anything he wrote.
  { text: "Violence is the last refuge of the incompetent.", author: "Isaac Asimov" },
  { text: "Never let your sense of morals prevent you from doing what is right.", author: "Isaac Asimov" },
  { text: "Self-education is, I firmly believe, the only kind of education there is.", author: "Isaac Asimov" },
  { text: "Writing, to me, is simply thinking through my fingers.", author: "Isaac Asimov" },
  { text: "The saddest aspect of life right now is that science gathers knowledge faster than society gathers wisdom.", author: "Isaac Asimov" },

  // Ursula K. Le Guin
  // Skipped "the creative adult is the child who survived" — Le Guin herself
  // publicly denied writing it.
  { text: "We live in capitalism. Its power seems inescapable. So did the divine right of kings.", author: "Ursula K. Le Guin" },
  { text: "It is good to have an end to journey toward; but it is the journey that matters, in the end.", author: "Ursula K. Le Guin" },
  { text: "Love doesn't just sit there, like a stone; it has to be made, like bread, remade all the time, made new.", author: "Ursula K. Le Guin" },
  { text: "When you light a candle, you also cast a shadow.", author: "Ursula K. Le Guin" },
  { text: "You cannot buy the revolution. You cannot make the revolution. You can only be the revolution.", author: "Ursula K. Le Guin" },

  // Flannery O'Connor — from her letters (The Habit of Being) and the
  // essays collected in Mystery and Manners.
  { text: "The truth does not change according to our ability to stomach it.", author: "Flannery O'Connor" },
  { text: "I can, with one eye squinted, take it all as a blessing.", author: "Flannery O'Connor" },
  { text: "The writer operates at a peculiar crossroads where time and place and eternity somehow meet.", author: "Flannery O'Connor" },

  // Thomas Merton
  { text: "The beginning of love is to let those we love be perfectly themselves, and not to twist them to fit our own image.", author: "Thomas Merton" },
  { text: "Happiness is not a matter of intensity but of balance, order, rhythm and harmony.", author: "Thomas Merton" },
  { text: "My Lord God, I have no idea where I am going. I do not see the road ahead of me.", author: "Thomas Merton" },

  // Dorothy Day
  { text: "The greatest challenge of the day is: how to bring about a revolution of the heart.", author: "Dorothy Day" },
  { text: "We have all known the long loneliness, and we have learned that the only solution is love and that love comes with community.", author: "Dorothy Day" },
  { text: "I really only love God as much as I love the person I love the least.", author: "Dorothy Day" },

  // G.K. Chesterton
  // Skipped "fairy tales tell children the dragons can be killed" — that
  // wording is Neil Gaiman paraphrasing Chesterton, not Chesterton.
  { text: "The Christian ideal has not been tried and found wanting. It has been found difficult; and left untried.", author: "G.K. Chesterton" },
  { text: "Angels can fly because they can take themselves lightly.", author: "G.K. Chesterton" },

  // Annie Dillard
  { text: "How we spend our days is, of course, how we spend our lives.", author: "Annie Dillard" },
  { text: "Spend it all, shoot it, play it, lose it, all, right away, every time.", author: "Annie Dillard" },
  { text: "Beauty and grace are performed whether or not we will sense them. The least we can do is try to be there.", author: "Annie Dillard" },

  // Rainer Maria Rilke (Letters to a Young Poet)
  // Skipped "the only journey is the one within" — pinned on Rilke
  // everywhere, traceable to nothing he wrote.
  { original: "Seien Sie geduldig gegen alles Ungelöste in Ihrem Herzen und versuchen Sie, die Fragen selbst liebzuhaben.", text: "Be patient toward all that is unsolved in your heart and try to love the questions themselves.", author: "Rainer Maria Rilke" },
  { original: "Vielleicht sind alle Drachen unseres Lebens Prinzessinnen, die nur darauf warten, uns einmal schön und mutig zu sehen.", text: "Perhaps all the dragons in our lives are princesses who are only waiting to see us act, just once, with beauty and courage.", author: "Rainer Maria Rilke" },

  // Mary Oliver
  { text: "Tell me, what is it you plan to do with your one wild and precious life?", author: "Mary Oliver" },
  { text: "Instructions for living a life: Pay attention. Be astonished. Tell about it.", author: "Mary Oliver" },
  { text: "Someone I loved once gave me a box full of darkness. It took me years to understand that this, too, was a gift.", author: "Mary Oliver" },

  // Natalie Goldberg
  { text: "Our task is to say a holy yes to the real things of our life as they exist.", author: "Natalie Goldberg" },
  { text: "Trust in what you love, continue to do it, and it will take you where you need to go.", author: "Natalie Goldberg" },

  // Jorge Luis Borges — original Spanish first, English below.
  { original: "Yo que me figuraba el Paraíso bajo la especie de una biblioteca.", text: "I, who had always imagined Paradise to be a kind of library.", author: "Jorge Luis Borges" },
  { original: "La duda es uno de los nombres de la inteligencia.", text: "Doubt is one of the names of intelligence.", author: "Jorge Luis Borges" },
  { original: "El olvido es la única venganza y el único perdón.", text: "Forgetting is the only revenge and the only forgiveness.", author: "Jorge Luis Borges" },
  { original: "Uno no es lo que es por lo que escribe, sino por lo que ha leído.", text: "One is not what one is for what one writes, but for what one has read.", author: "Jorge Luis Borges" },

  // Federico García Lorca
  { original: "No sólo de pan vive el hombre. Yo, si tuviera hambre y estuviera desvalido en la calle, no pediría un pan; sino que pediría medio pan y un libro.", text: "Man does not live by bread alone. If I were hungry and helpless in the street, I would not ask for bread; I would ask for half a loaf and a book.", author: "Federico García Lorca" },
  { original: "El teatro es la poesía que se levanta del libro y se hace humana.", text: "Theatre is poetry that rises up out of the book and becomes human.", author: "Federico García Lorca" },
  { original: "Verde que te quiero verde. Verde viento. Verdes ramas.", text: "Green, how I want you green. Green wind. Green branches.", author: "Federico García Lorca" },

  // Octavia Butler (the Earthseed verses are from Parable of the Sower)
  { text: "All that you touch you change. All that you change changes you.", author: "Octavia Butler" },
  { text: "The only lasting truth is Change.", author: "Octavia Butler" },
  { text: "Kindness eases change.", author: "Octavia Butler" },

  // Terry Pratchett
  { text: "It's still magic even if you know how it's done.", author: "Terry Pratchett" },
  { text: "Wisdom comes from experience. Experience is often a result of lack of wisdom.", author: "Terry Pratchett" },
  { text: "Why do you go away? So that you can come back.", author: "Terry Pratchett" },
]

// Blank state for the Gifts add/edit form. Module-level so opening and
// clearing the form always reference the same shape — price is a string
// here (not a number) because it is bound to a text input.
const EMPTY_GIFT_FORM = { recipient: '', item: '', store: '', price: '', url: '', occasion: '', notes: '' }

// Triage queue: an item qualifies once it's gone this many days without
// a decision, and Snooze pushes it this far into the future.
const TRIAGE_DAYS = 14
const DAY_MS = 24 * 60 * 60 * 1000

// ── Autumn quotes (September–November only) ─────────────────────────
// Same sourcing bar as above: every line is from the author's actual
// published work. Two halves — the season itself, and a mystical /
// witchy / gently-spooky set for October. Nothing with a body in it.
const AUTUMN_QUOTES = [
  // The season
  { text: "Season of mists and mellow fruitfulness, close bosom-friend of the maturing sun.", author: "John Keats" },
  { text: "I cannot endure to waste anything so precious as autumnal sunshine by staying in the house.", author: "Nathaniel Hawthorne" },
  { text: "October is the month for painted leaves.", author: "Henry David Thoreau" },
  { text: "I would rather sit on a pumpkin and have it all to myself than be crowded on a velvet cushion.", author: "Henry David Thoreau" },
  { text: "Every leaf speaks bliss to me, fluttering from the autumn tree.", author: "Emily Brontë" },
  { text: "Lord: it is time. The summer was immense.", author: "Rainer Maria Rilke" },
  { text: "Margaret, are you grieving over Goldengrove unleaving?", author: "Gerard Manley Hopkins" },
  { text: "I'm so glad I live in a world where there are Octobers.", author: "L. M. Montgomery" },
  { text: "Life starts all over again when it gets crisp in the fall.", author: "F. Scott Fitzgerald" },
  { text: "No spring nor summer beauty hath such grace as I have seen in one autumnal face.", author: "John Donne" },
  { text: "That time of year thou mayst in me behold, when yellow leaves, or none, or few, do hang.", author: "William Shakespeare" },
  { text: "The trees are in their autumn beauty, the woodland paths are dry.", author: "W. B. Yeats" },
  { text: "To every thing there is a season, and a time to every purpose under the heaven.", author: "Ecclesiastes 3:1" },
  { text: "Oh my, it's fruitcake weather!", author: "Truman Capote" },
  { text: "Delicious autumn! My very soul is wedded to it.", author: "George Eliot" },
  { text: "Autumn is a second spring when every leaf is a flower.", author: "Albert Camus" },
  { text: "Another fall, another turned page.", author: "Wallace Stegner" },
  { text: "Thanks are the highest form of thought; gratitude is happiness doubled by wonder.", author: "G. K. Chesterton" },

  // Mystical, witchy, gently spooky
  { text: "During the whole of a dull, dark, and soundless day in the autumn of the year, when the clouds hung oppressively low in the heavens…", author: "Edgar Allan Poe" },
  { text: "It was night in the lonesome October of my most immemorial year.", author: "Edgar Allan Poe" },
  { text: "Those who dream by day are cognizant of many things which escape those who dream only by night.", author: "Edgar Allan Poe" },
  { text: "All that we see or seem is but a dream within a dream.", author: "Edgar Allan Poe" },
  { text: "Once upon a midnight dreary, while I pondered, weak and weary…", author: "Edgar Allan Poe" },
  { text: "Double, double toil and trouble; fire burn and cauldron bubble.", author: "William Shakespeare" },
  { text: "'Tis now the very witching time of night.", author: "William Shakespeare" },
  { text: "There are more things in heaven and earth, Horatio, than are dreamt of in your philosophy.", author: "William Shakespeare" },
  { text: "Witchcraft was hung, in History, but History and I find all the Witchcraft that we need around us, every Day.", author: "Emily Dickinson" },
  { text: "One need not be a Chamber — to be Haunted.", author: "Emily Dickinson" },
  { text: "Beware; for I am fearless, and therefore powerful.", author: "Mary Shelley" },
  { text: "Listen to them — the children of the night. What music they make!", author: "Bram Stoker" },
  { text: "A drowsy, dreamy influence seems to hang over the land, and to pervade the very atmosphere.", author: "Washington Irving" },
  { text: "First of all, it was October, a rare month for boys.", author: "Ray Bradbury" },
  { text: "Being brave doesn't mean you aren't scared. It means you are scared, really scared, and you do the right thing anyway.", author: "Neil Gaiman" },
]

// ── Christmas quotes (day after Thanksgiving – January 6) ───────────
// Same sourcing bar as the other sets: each line is from the author's
// actual published work, quoted as written (the Irving line is the real
// sentence from The Sketch Book, not the shortened version that gets
// passed around). Scripture is the King James wording.
const CHRISTMAS_QUOTES = [
  { text: "I will honour Christmas in my heart, and try to keep it all the year.", author: "Charles Dickens" },
  { text: "God bless us, every one!", author: "Charles Dickens" },
  { text: "A good time; a kind, forgiving, charitable, pleasant time.", author: "Charles Dickens" },
  { text: "There is nothing in the world so irresistibly contagious as laughter and good-humour.", author: "Charles Dickens" },
  { text: "Fear not: for, behold, I bring you good tidings of great joy, which shall be to all people.", author: "Luke 2:10" },
  { text: "Glory to God in the highest, and on earth peace, good will toward men.", author: "Luke 2:14" },
  { text: "The people that walked in darkness have seen a great light.", author: "Isaiah 9:2" },
  { text: "And the light shineth in darkness; and the darkness comprehended it not.", author: "John 1:5" },
  { text: "Love came down at Christmas, Love all lovely, Love Divine.", author: "Christina Rossetti" },
  { text: "So hallow'd and so gracious is the time.", author: "William Shakespeare" },
  { text: "Ring out the old, ring in the new, ring, happy bells, across the snow.", author: "Alfred, Lord Tennyson" },
  { text: "Happy Christmas to all, and to all a good-night!", author: "Clement Clarke Moore" },
  { text: "Christmas won't be Christmas without any presents.", author: "Louisa May Alcott" },
  { text: "The season for kindling, not merely the fire of hospitality in the hall, but the genial flame of charity in the heart.", author: "Washington Irving" },
  { text: "I heard the bells on Christmas Day, their old, familiar carols play.", author: "Henry Wadsworth Longfellow" },
  { text: "The hopes and fears of all the years are met in thee tonight.", author: "Phillips Brooks" },
  { text: "Yes, Virginia, there is a Santa Claus.", author: "Francis P. Church" },
  { text: "At Christmas play and make good cheer, for Christmas comes but once a year.", author: "Thomas Tusser" },
]

// ── Winter quotes (January 7 – end of February) ─────────────────────
// Same bar again. Cold, quiet, and a little light at the end of it.
const WINTER_QUOTES = [
  { text: "If Winter comes, can Spring be far behind?", author: "Percy Bysshe Shelley" },
  { text: "In the bleak mid-winter, frosty wind made moan, earth stood hard as iron, water like a stone.", author: "Christina Rossetti" },
  { text: "A sad tale's best for winter.", author: "William Shakespeare" },
  { text: "Blow, blow, thou winter wind, thou art not so unkind as man's ingratitude.", author: "William Shakespeare" },
  { text: "How like a winter hath my absence been from thee.", author: "William Shakespeare" },
  { text: "Now is the winter of our discontent made glorious summer by this sun of York.", author: "William Shakespeare" },
  { text: "I wonder if the snow loves the trees and fields, that it kisses them so gently?", author: "Lewis Carroll" },
  { text: "Announced by all the trumpets of the sky, arrives the snow.", author: "Ralph Waldo Emerson" },
  { text: "The Frost performs its secret ministry, unhelped by any wind.", author: "Samuel Taylor Coleridge" },
  { text: "There's a certain Slant of light, Winter Afternoons.", author: "Emily Dickinson" },
  { text: "It sifts from Leaden Sieves — it powders all the Wood.", author: "Emily Dickinson" },
  { text: "The woods are lovely, dark and deep.", author: "Robert Frost" },
  { text: "One must have a mind of winter to regard the frost and the boughs of the pine-trees crusted with snow.", author: "Wallace Stevens" },
  { text: "He giveth snow like wool: he scattereth the hoarfrost like ashes.", author: "Psalm 147:16" },
  { text: "Ring out, wild bells, to the wild sky.", author: "Alfred, Lord Tennyson" },
  { original: "Au milieu de l'hiver, j'apprenais enfin qu'il y avait en moi un été invincible.", text: "In the midst of winter, I found there was, within me, an invincible summer.", author: "Albert Camus" },
]

// ── Spring quotes (early spring, spring, late spring) ───────────────
// Same bar as the other sets. Scripture is the King James wording. The
// Rilke is Sonnets to Orpheus I.21.
const SPRING_QUOTES = [
  { text: "Nothing is so beautiful as Spring — when weeds, in wheels, shoot long and lovely and lush.", author: "Gerard Manley Hopkins" },
  { text: "For, lo, the winter is past, the rain is over and gone; the flowers appear on the earth; the time of the singing of birds is come.", author: "Song of Solomon 2:11–12" },
  { text: "Spring is the time of plans and projects.", author: "Leo Tolstoy" },
  { original: "Frühling ist wiedergekommen. Die Erde ist wie ein Kind, das Gedichte weiß.", text: "Spring has come again. The earth is like a child who knows poems by heart.", author: "Rainer Maria Rilke" },
  { text: "When all at once I saw a crowd, a host, of golden daffodils.", author: "William Wordsworth" },
  { text: "In the spring a young man's fancy lightly turns to thoughts of love.", author: "Alfred, Lord Tennyson" },
  { text: "The year's at the spring and day's at the morn.", author: "Robert Browning" },
  { text: "Oh, to be in England now that April's there.", author: "Robert Browning" },
  { text: "A little Madness in the Spring is wholesome even for the King.", author: "Emily Dickinson" },
  { text: "Dear March — Come in — How glad I am —", author: "Emily Dickinson" },
  { text: "“Hope” is the thing with feathers — that perches in the soul.", author: "Emily Dickinson" },
  { text: "It was one of those March days when the sun shines hot and the wind blows cold: when it is summer in the light, and winter in the shade.", author: "Charles Dickens" },
  { text: "Loveliest of trees, the cherry now is hung with bloom along the bough.", author: "A. E. Housman" },
  { text: "Sweet April showers do spring May flowers.", author: "Thomas Tusser" },
  { text: "Where you tend a rose, my lad, a thistle cannot grow.", author: "Frances Hodgson Burnett" },
  { text: "From you have I been absent in the spring.", author: "William Shakespeare" },
  { text: "Rough winds do shake the darling buds of May.", author: "William Shakespeare" },
  { text: "Walden was dead and is alive again.", author: "Henry David Thoreau" },
]

// ── Easter quotes (Easter Sunday – Divine Mercy Sunday) ─────────────
// Scripture is the King James wording. The John Paul II line is from his
// 1986 Angelus in Adelaide; it gets passed around as St. Augustine's,
// which it isn't.
const EASTER_QUOTES = [
  { text: "He is not here: for he is risen, as he said.", author: "Matthew 28:6" },
  { text: "Why seek ye the living among the dead?", author: "Luke 24:5" },
  { text: "I am the resurrection, and the life.", author: "John 11:25" },
  { text: "This is the day which the Lord hath made; we will rejoice and be glad in it.", author: "Psalm 118:24" },
  { text: "Weeping may endure for a night, but joy cometh in the morning.", author: "Psalm 30:5" },
  { text: "O death, where is thy sting? O grave, where is thy victory?", author: "1 Corinthians 15:55" },
  { text: "Behold, I make all things new.", author: "Revelation 21:5" },
  { text: "Christ the Lord is risen today, Alleluia!", author: "Charles Wesley" },
  { text: "Death, thou shalt die.", author: "John Donne" },
  { text: "Most glorious Lord of life, that on this day didst make thy triumph over death and sin.", author: "Edmund Spenser" },
  { text: "Rise heart; thy Lord is risen.", author: "George Herbert" },
  { text: "Let him easter in us, be a dayspring to the dimness of us.", author: "Gerard Manley Hopkins" },
  { text: "We are an Easter people and Hallelujah is our song.", author: "Pope St. John Paul II" },
  { text: "Jesus, I trust in You.", author: "St. Faustina Kowalska" },
]

// ── Summer quotes (summer and late summer) ──────────────────────────
// Same bar. The Henry James line comes to us through Edith Wharton's
// memoir, A Backward Glance, which is where it's recorded.
const SUMMER_QUOTES = [
  { text: "Shall I compare thee to a summer's day? Thou art more lovely and more temperate.", author: "William Shakespeare" },
  { text: "And summer's lease hath all too short a date.", author: "William Shakespeare" },
  { text: "I know a bank where the wild thyme blows.", author: "William Shakespeare" },
  { text: "Live in each season as it passes; breathe the air, drink the drink, taste the fruit.", author: "Henry David Thoreau" },
  { text: "Summer afternoon — summer afternoon; to me those have always been the two most beautiful words in the English language.", author: "Henry James" },
  { text: "I had that familiar conviction that life was beginning over again with the summer.", author: "F. Scott Fitzgerald" },
  { text: "And what is so rare as a day in June? Then, if ever, come perfect days.", author: "James Russell Lowell" },
  { text: "To sit in the shade on a fine day, and look upon verdure, is the most perfect refreshment.", author: "Jane Austen" },
  { text: "As imperceptibly as Grief the Summer lapsed away.", author: "Emily Dickinson" },
  { text: "The poetry of earth is never dead.", author: "John Keats" },
  { text: "The summer night is like a perfection of thought.", author: "Wallace Stevens" },
  { text: "Dandelion wine. The words were summer on the tongue.", author: "Ray Bradbury" },
  { text: "Summertime, and the livin' is easy.", author: "DuBose Heyward" },
  { text: "While the earth remaineth, seedtime and harvest, and cold and heat, and summer and winter, and day and night shall not cease.", author: "Genesis 8:22" },
  { text: "Thou hast made summer and winter.", author: "Psalm 74:17" },
]

// ── Northwest quotes (all year, on top of each season's own list) ────
// Ana asked for hopeful lines with a Twin Peaks / X-Files "Northwest
// spooky" feel, from four sources: Twin Peaks, The X-Files, Northern
// Exposure and Mary Oliver. Same bar as everything above: each line was
// read on a page that quotes it word for word (checked Nov 23, 2026),
// and anything we couldn't find written down was left out.
//   Twin Peaks: comicbook.com's Dale Cooper quotes, Yahoo News UK's "Top
//     10 Agent Cooper quotes", twinpeaksblog.com's episode 1.006 script
//     excerpt, needsomefun.net's 70 quotes, IMDb's "Arbitrary Law" page.
//     Left out: "The owls are not what they seem" (the lists disagree on
//     who says it) and the Douglas firs line (no page had it verbatim).
//   The X-Files: the Wikiquote season pages, episode noted per line.
//   Northern Exposure: IMDb's series quotes page and moviemistakes.com.
//   Mary Oliver: Wikiquote, with the poem or book noted per line. Her two
//     lines already in DEFAULT_QUOTES aren't repeated here.
// QUOTES (below the themes) adds these to whatever season is showing, so
// they come up all year.
const NORTHWEST_QUOTES = [
  // Twin Peaks
  { text: "Every day, once a day, give yourself a present.", author: "Dale Cooper, Twin Peaks" }, // 1.006
  { text: "Don't plan it; don't wait for it; just let it happen.", author: "Dale Cooper, Twin Peaks" }, // 1.006
  { text: "I have no idea where this will lead us, but I have a definite feeling it will be a place both wonderful and strange.", author: "Dale Cooper, Twin Peaks" }, // 2.018
  { text: "That's what you do in a town where a yellow light still means slow down, not go faster.", author: "Dale Cooper, Twin Peaks" },
  { text: "You know, this is — excuse me — a damn fine cup of coffee.", author: "Dale Cooper, Twin Peaks" },
  { text: "Black as midnight on a moonless night.", author: "Dale Cooper, Twin Peaks" },
  { text: "Diane, if you ever get up this way, that cherry pie is worth a stop.", author: "Dale Cooper, Twin Peaks" }, // pilot
  { text: "This must be where pies go when they die.", author: "Dale Cooper, Twin Peaks" },
  { text: "You're on the path. You don't need to know where it leads. Just follow.", author: "Hawk, Twin Peaks" },

  // The X-Files
  { text: "I want to believe.", author: "Fox Mulder, The X-Files" }, // Conduit
  { text: "I'm more certain than ever the truth is out there, Scully.", author: "Fox Mulder, The X-Files" }, // Paper Clip
  { text: "I've always figured that dreams are answers to questions we haven't figured out how to ask yet.", author: "Fox Mulder, The X-Files" }, // Excelsis Dei
  { text: "Our eyes turn skyward, ready to accept the truly incredible, to find our destiny written in the stars.", author: "Fox Mulder, The X-Files" }, // Patient X
  { text: "Even when the world was falling apart, you were my constant... my touchstone.", author: "Fox Mulder, The X-Files" }, // Amor Fati
  { text: "Nothing happens in contradiction to nature, only in contradiction to what we know of it.", author: "Dana Scully, The X-Files" }, // Herrenvolk
  { text: "And that's a place to start. That's where the hope is.", author: "Dana Scully, The X-Files" }, // Herrenvolk
  { text: "Mulder, even if George Hale only saw elves in his mind, the telescope still got built. Don't give up.", author: "Dana Scully, The X-Files" }, // Little Green Men
  { text: "The truths are out there.", author: "Dana Scully, The X-Files" }, // Trust No 1

  // Northern Exposure
  { text: "Be open to your dreams, people. Embrace that distant shore. Because our mortal journey is over all too soon.", author: "Chris Stevens, Northern Exposure" },
  { text: "Light is more than watts and footcandles. Light is metaphor.", author: "Chris Stevens, Northern Exposure" },
  { text: "Light is knowledge. Light is life. Light is light.", author: "Chris Stevens, Northern Exposure" },
  { text: "Rain usually makes me feel mellow: curl up in a corner time, slow down, smell the furniture.", author: "Chris Stevens, Northern Exposure" },
  { text: "It's a messy business, life. It's hard to figure - full of surprises. Some good. Some bad.", author: "Chris Stevens, Northern Exposure" },
  { text: "So give that ol' dark night of the soul a hug. Howl the eternal yes!", author: "Chris Stevens, Northern Exposure" },
  { text: "Life here is so elemental. So real.", author: "Joel Fleischman, Northern Exposure" },
  { text: "It's totally exhilarating, and I feel very lucky to be here. Very, very lucky.", author: "Joel Fleischman, Northern Exposure" },
  { text: "The richest man is the guy who has nothing.", author: "Marilyn Whirlwind, Northern Exposure" },

  // Mary Oliver
  { text: "You do not have to be good.", author: "Mary Oliver" }, // Wild Geese
  { text: "Keep some room in your heart for the unimaginable.", author: "Mary Oliver" }, // Evidence
  { text: "Every day I see or hear something that more or less kills me with delight", author: "Mary Oliver" }, // Why I Wake Early
  { text: "I believe in kindness. Also in mischief. Also in singing, especially when singing is not necessarily prescribed.", author: "Mary Oliver" }, // Evidence
  { text: "My work is loving the world. Here the sunflowers, there the hummingbird — equal seekers of sweetness", author: "Mary Oliver" }, // Thirst
  { text: "Listen. Are you breathing just a little and calling it a life?", author: "Mary Oliver" }, // West Wind
  { text: "I don't want to end up simply having visited this world.", author: "Mary Oliver" }, // When Death Comes
  { text: "You can have the other words — chance, luck, coincidence, serendipity. I'll take grace.", author: "Mary Oliver" }, // Winter Hours
  { text: "I stood willingly and gladly in the characters of everything — other people, trees, clouds.", author: "Mary Oliver" }, // Blue Pastures
  { text: "So every day I was surrounded by the beautiful crying forth of the ideas of God, one of which was you.", author: "Mary Oliver" }, // So every day
]

// ── Seasonal theme ──────────────────────────────────────────────────
// Sorter has two looks. `default` is the navy palette Ana sourced and
// the app has always used. `autumn` is the "Fig & Mustard" look, on
// from September 1 through November 30 and off again on December 1 —
// nothing to remember to switch back.
//
// Every color the app uses lives here as a CSS variable, so a theme is
// just a different set of values for the same names. The CSS below
// never mentions a hex code directly (except pure white); it only ever
// says var(--navy), var(--sand), etc. To add a winter theme later, add
// a third entry here and teach getSeason() when to pick it.
const THEMES = {
  default: {
    navy: '#30364F',       // header, buttons, primary text, floating +
    dusty: '#ACBAC4',      // eyebrow, checkbox rings, dashed add-button border
    sand: '#E1D9BC',       // quote text on header, done-task background, pills
    cream: '#F0F0DB',      // page background, inputs
    navyMid: '#4A5270',    // category labels, secondary text
    navyLight: '#6B7494',  // meta text, counts, chevrons
    sandDark: '#C4BAA0',   // hairline borders
    accent: '#E8C4A8',     // the italic "by Ana" in the title
    doneOpacity: '.6',     // how faded a checked-off task looks
    mic: '#c0392b',        // mic button while recording
    micFg: '#ffffff',      // mic icon while recording
    micGlow: '192,57,43',  // RGB triple for the recording pulse rings
    okBg: '#e6f4ea', okText: '#2d6a3f',   // "Added 3 tasks" status pill
    errBg: '#fce8e8', errText: '#a33333', // "Error — try again" status pill
  },
  autumn: {
    navy: '#3A2A3E',       // fig
    dusty: '#BFA3B0',      // dusty mauve
    sand: '#E3C270',       // mustard
    cream: '#F3EFE6',      // parchment
    navyMid: '#5A4560',
    navyLight: '#7E6A84',
    sandDark: '#D0C2A8',   // parchment dark
    accent: '#E3A857',     // marigold
    doneOpacity: '.5',     // mustard is louder than sand, so fade done tasks a touch more
    mic: '#E3A857',        // the old red vanished against fig — marigold reads instead
    micFg: '#3A2A3E',      // fig icon on marigold (white on marigold was too faint)
    micGlow: '227,168,87',
    okBg: '#E9EFE0', okText: '#4A6E3C',
    errBg: '#F5E3DC', errText: '#8B3A2F',
  },
  // Halloween week only (Oct 25-31). Same bones as autumn, taken down a
  // couple of stops: blackcurrant ink instead of fig, antique gold instead
  // of mustard, and ember doing the accent work. Gothic, not costume-y.
  hallows: {
    navy: '#1F1526',       // blackcurrant ink
    dusty: '#A594B0',      // ash lilac
    sand: '#D9A441',       // antique gold
    cream: '#EFE6D9',      // aged parchment
    navyMid: '#4B3555',
    navyLight: '#6E5A78',
    sandDark: '#D5C4AE',
    accent: '#E2703A',     // ember
    doneOpacity: '.45',    // darker ground, so done tasks fade a touch more
    mic: '#E2703A',
    micFg: '#1F1526',
    micGlow: '226,112,58',
    okBg: '#E3E9DC', okText: '#47603A',
    errBg: '#F2DED6', errText: '#8A3520',
  },
  // Christmas: the day after Thanksgiving through Epiphany (Jan 6).
  // "Holly & Gold" (Nov 27 2026 -- replaced the first, all-pine look,
  // which read as a forest rather than as Christmas). Holly-berry red is
  // the ink: header, titles, buttons, the iPhone status bar. Gold does
  // the shine (quote, pills, the + button). Evergreen carries the quieter
  // text and the checkboxes, so every list is red-and-green.
  // Contrast: white on red 10.3:1, gold on red 6.2:1, blush on red 6.4:1,
  // red on paper 9.1:1, evergreen on paper 6.8:1, light evergreen 5.1:1,
  // red + on the gold button 6.2:1.
  christmas: {
    navy: '#7A1E2C',       // holly berry
    dusty: '#EBC3BD',      // blush (quote author, small text on the red header)
    sand: '#EDC56A',       // gold
    cream: '#F8F1E7',      // warm paper
    navyMid: '#2F5D45',    // evergreen
    navyLight: '#4A6E5A',  // light evergreen
    sandDark: '#E4D2C4',   // hairlines
    accent: '#EDC56A',     // gold -- the + button
    doneOpacity: '.5',
    mic: '#2F6B4A',        // evergreen while recording
    micFg: '#ffffff',
    micGlow: '47,107,74',
    okBg: '#E2EEDF', okText: '#2E6A40',
    errBg: '#F7E0DB', errText: '#8E2F27',
    iconDot: 'navyLight',  // a green dot on the red home-screen icon
  },
  // Winter: January 7 through the end of February. "Frost & Hearth" --
  // night-blue ink, ice where the other themes have gold, cool snow-white
  // paper, and a single warm hearth colour as the accent so the whole
  // thing doesn't go cold.
  winter: {
    navy: '#22303F',       // winter night
    dusty: '#A7B6C2',      // frost
    sand: '#C9D8E2',       // ice
    cream: '#F1F3F3',      // snow
    navyMid: '#44566A',
    navyLight: '#5B6D82',
    sandDark: '#CBD3D8',
    accent: '#E0A27E',     // hearth
    doneOpacity: '.55',
    mic: '#A84E2A',        // ember
    micFg: '#ffffff',
    micGlow: '168,78,42',
    okBg: '#E2EEE6', okText: '#2F6B46',
    errBg: '#F6E3E0', errText: '#9A3A30',
    iconDot: 'accent',     // the hearth note on the home-screen icon, so it isn't all blue
  },
  // ── The spring and summer run (added 2026-11-19) ──────────────────
  // Seven looks from March through September, replacing the year-round
  // navy. Every ink is dark enough for white text on the header, and every
  // text pairing is at least 4.5:1. `iconDot` says which colour the dot
  // on the app icon uses (scripts/make-icons.py); without it, it's sand.
  //
  // Early spring, Mar 1-31. "Crocus & Thaw" -- late-winter dusk violet
  // (and Lent's colour, which covers most of March), primrose where the
  // others have gold, crocus lilac for the accent.
  earlyspring: {
    navy: '#2F2B48',       // dusk violet
    dusty: '#B9B2D0',      // crocus haze
    sand: '#E9DE9A',       // primrose
    cream: '#F3F2EC',      // thaw
    navyMid: '#4E4870',
    navyLight: '#625C80',
    sandDark: '#D6D2C4',
    accent: '#CDB8EE',     // crocus
    doneOpacity: '.55',
    mic: '#6E4A9E',
    micFg: '#ffffff',
    micGlow: '110,74,158',
    okBg: '#E4EEE3', okText: '#336A3E',
    errBg: '#F5E3E3', errText: '#963A3A',
    iconDot: 'accent',
  },
  // Spring, Apr 1 - May 15. "Blossom & Bark" -- dark cherry bark for the
  // ink, blossom pink, and new-leaf green.
  spring: {
    navy: '#3B2A2E',       // cherry bark
    dusty: '#C3CFA8',      // bud green
    sand: '#F2C9D0',       // blossom
    cream: '#F7F3F0',      // petal white
    navyMid: '#5B4549',
    navyLight: '#6E5A5E',
    sandDark: '#DDCFCB',
    accent: '#B4D88F',     // new leaf
    doneOpacity: '.55',
    mic: '#A8435A',        // cherry
    micFg: '#ffffff',
    micGlow: '168,67,90',
    okBg: '#E5EFDD', okText: '#3A6A33',
    errBg: '#F7E2E2', errText: '#953635',
    iconDot: 'accent',
  },
  // Easter, Easter Sunday through Divine Mercy Sunday (the octave). Its
  // date moves, so it sits on top of whichever spring it lands in.
  // "Dawn & Lily" -- the deep blue before sunrise, Easter gold, lily-white
  // paper, and a dawn-rose accent.
  easter: {
    navy: '#24386A',       // before dawn
    dusty: '#BFCBE0',      // first light
    sand: '#EBCB6B',       // Easter gold
    cream: '#FBF9F2',      // lily
    navyMid: '#41548A',
    navyLight: '#56679A',
    sandDark: '#E1D9C2',
    accent: '#F5BFA8',     // dawn rose
    doneOpacity: '.5',
    mic: '#D4A245',        // gold
    micFg: '#1B2A50',      // dark icon on gold (white on gold was too faint)
    micGlow: '212,162,69',
    okBg: '#E4EFE3', okText: '#2F6A3E',
    errBg: '#F7E3E0', errText: '#99382F',
  },
  // Late spring / early summer, May 16 - Jun 20. "Peony & Hedge" -- deep
  // hedge green, elderflower cream-yellow, and peony pink.
  latespring: {
    navy: '#263D2A',       // hedge
    dusty: '#BCCBA8',      // meadow
    sand: '#EFE3A6',       // elderflower
    cream: '#F7F6EE',
    navyMid: '#44604A',
    navyLight: '#55705A',
    sandDark: '#D6D7C3',
    accent: '#F5AFC1',     // peony
    doneOpacity: '.55',
    mic: '#B5476A',        // deep peony
    micFg: '#ffffff',
    micGlow: '181,71,106',
    okBg: '#E3EEDD', okText: '#30683A',
    errBg: '#F7E2E4', errText: '#96354A',
    iconDot: 'accent',
  },
  // Summer, Jun 21 - Jul 31. "Sea & Sun" -- deep sea teal, sun yellow,
  // sea foam, and coral.
  summer: {
    navy: '#12404F',       // deep water
    dusty: '#A6D3CF',      // sea foam
    sand: '#F3CC55',       // sun
    cream: '#FBF7EC',      // beach sand
    navyMid: '#2E5C6B',
    navyLight: '#44707E',
    sandDark: '#E2D9BF',
    accent: '#FF9F80',     // coral
    doneOpacity: '.5',     // the yellow is loud, so done tasks fade a touch more
    mic: '#C2472B',
    micFg: '#ffffff',
    micGlow: '194,71,43',
    okBg: '#E1F0E8', okText: '#24674A',
    errBg: '#FBE3DD', errText: '#9C3624',
    iconDot: 'accent',
  },
  // Late summer, Aug 1-31. "Wheat & Sunset" -- dark walnut earth, wheat,
  // dry grass, and a low orange sun.
  latesummer: {
    navy: '#36291F',       // walnut
    dusty: '#C9BC9E',      // dry grass
    sand: '#ECCB7A',       // wheat
    cream: '#F7F1E4',
    navyMid: '#5A4838',
    navyLight: '#6E5C4B',
    sandDark: '#DED2BB',
    accent: '#F2A066',     // sunset
    doneOpacity: '.55',
    mic: '#AD5424',
    micFg: '#ffffff',
    micGlow: '173,84,36',
    okBg: '#E7EEDC', okText: '#41652F',
    errBg: '#F6E1DA', errText: '#943A26',
    iconDot: 'accent',
  },
  // Early fall, Sep 1-30, before autumn proper. "Orchard" -- deep olive
  // for leaves just starting to turn, goldenrod, and apple red.
  earlyfall: {
    navy: '#33341E',       // olive
    dusty: '#C2BE96',      // sage gold
    sand: '#E0BE52',       // goldenrod
    cream: '#F6F2E5',
    navyMid: '#55573A',
    navyLight: '#66684A',
    sandDark: '#DAD3BB',
    accent: '#E8876A',     // apple
    doneOpacity: '.55',
    mic: '#B4442E',
    micFg: '#ffffff',
    micGlow: '180,68,46',
    okBg: '#E6EEDA', okText: '#3E6630',
    errBg: '#F6E1DC', errText: '#933628',
    iconDot: 'accent',
  },
}

// Which theme is it? (JavaScript counts months from 0, so 8 is September.)
// You can preview any look any time of year with ?theme=<name> in the
// URL, e.g. ?theme=summer -- handy for checking the winter look in July
// without editing code. `default`, the original navy, is no longer on
// the calendar but still works this way.
//
//   earlyspring  Mar 1-31
//   spring       Apr 1 - May 15
//   easter       Easter Sunday - Divine Mercy Sunday (on top of either spring)
//   latespring   May 16 - Jun 20
//   summer       Jun 21 - Jul 31
//   latesummer   Aug 1-31
//   earlyfall    Sep 1-30
//   autumn       Oct 1-24, Nov 1 - Thanksgiving
//   hallows      Oct 25-31
//   christmas    day after Thanksgiving - Jan 6
//   winter       Jan 7 - end of Feb
function getSeason() {
  if (typeof window !== 'undefined') {
    const forced = new URLSearchParams(window.location.search).get('theme')
    if (forced && THEMES[forced]) return forced
  }
  const now = new Date()
  const month = now.getMonth()
  const day = now.getDate()
  // Easter first: it moves (Mar 22 - Apr 25), so it can land in either
  // spring, and its octave wins over both.
  const easter = easterSunday(now.getFullYear())
  const sinceEaster = daysBetween(easter, now)
  if (sinceEaster >= 0 && sinceEaster <= 7) return 'easter'
  // Halloween week: Oct 25-31 (the Sunday before Halloween through the day
  // itself in 2026). Clears on Nov 1 with nothing to remember.
  if (month === 9 && day >= 25) return 'hallows'
  // Christmas: the day after Thanksgiving through Epiphany (Jan 6).
  // Thanksgiving is the fourth Thursday of November, so its date moves
  // (Nov 22-28). thanksgivingDay() works it out for whatever year it is.
  if (month === 10 && day > thanksgivingDay(now.getFullYear())) return 'christmas'
  if (month === 11) return 'christmas'
  if (month === 0 && day <= 6) return 'christmas'
  // Winter: Jan 7 through the end of February.
  if (month === 0 || month === 1) return 'winter'
  // The rest of autumn: Oct 1-24, and Nov 1 through Thanksgiving.
  if (month === 9 || month === 10) return 'autumn'
  if (month === 8) return 'earlyfall'
  if (month === 7) return 'latesummer'
  if (month === 6 || (month === 5 && day >= 21)) return 'summer'
  if (month === 5 || (month === 4 && day >= 16)) return 'latespring'
  if (month === 3 || month === 4) return 'spring'
  return 'earlyspring' // March
}

// Easter Sunday for a year (Western churches), as a local Date at
// midnight. The "Anonymous Gregorian" method -- the standard arithmetic
// for the date the church calendar gives. 2027: Mar 28. 2028: Apr 16.
function easterSunday(year) {
  const a = year % 19
  const b = Math.floor(year / 100)
  const c = year % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const month = Math.floor((h + l - 7 * m + 114) / 31) // 3 = March, 4 = April
  const day = ((h + l - 7 * m + 114) % 31) + 1
  return new Date(year, month - 1, day)
}

// Day-of-month of US Thanksgiving (fourth Thursday of November).
// getDay() is 0 for Sunday ... 4 for Thursday. Find the first Thursday,
// then add three weeks.
function thanksgivingDay(year) {
  const firstWeekday = new Date(year, 10, 1).getDay()
  const firstThursday = 1 + ((4 - firstWeekday + 7) % 7)
  return firstThursday + 21
}

const SEASON = getSeason()
const THEME = THEMES[SEASON]
const QUOTES = ({
  autumn: AUTUMN_QUOTES,
  hallows: AUTUMN_QUOTES,
  christmas: CHRISTMAS_QUOTES,
  winter: WINTER_QUOTES,
  earlyspring: SPRING_QUOTES,
  spring: SPRING_QUOTES,
  easter: EASTER_QUOTES,
  latespring: SPRING_QUOTES,
  summer: SUMMER_QUOTES,
  latesummer: SUMMER_QUOTES,
  earlyfall: AUTUMN_QUOTES,
}[SEASON] || DEFAULT_QUOTES).concat(NORTHWEST_QUOTES)

// -- Seasonal header photographs ---------------------------------------
// Six photographs live in public/seasons/. One is chosen per day from the
// date, so the header is steady all day and different tomorrow. Both
// autumn levels draw on the same six -- the palette and the scrim over
// them do the seasonal work -- but Halloween week leads with the foggy
// one. The default (Dec-Aug) look has no photo at all.
//
// Sources, all Pexels (free for personal and commercial use, attribution
// not required): canopy-above 6198224, lone-larch 10173742,
// fog-wood 38037931, leaf-road 33528159, big-beech 19156351,
// red-beech 34574533.
const SEASON_IMAGES = {
  autumn:  ['canopy-above', 'lone-larch', 'fog-wood', 'leaf-road', 'big-beech', 'red-beech'],
  hallows: ['fog-wood', 'red-beech', 'canopy-above', 'lone-larch', 'big-beech', 'leaf-road'],
}

// Which of the six is it today? Day-of-year modulo the list length. Add
// ?image=fog-wood to the URL to pin one while you are looking at it, the
// same way ?theme= pins a palette.
function pickSeasonImage(season) {
  const list = SEASON_IMAGES[season]
  if (!list) return null
  if (typeof window !== 'undefined') {
    const forced = new URLSearchParams(window.location.search).get('image')
    if (forced && list.includes(forced)) return '/seasons/' + forced + '.webp'
  }
  const now = new Date()
  // Halloween week is seven days and the list is six, so day seven would
  // otherwise repeat day one at random. Instead the week walks the list in
  // order from Oct 25, and Halloween night itself always gets the fog.
  if (season === 'hallows') {
    const d = now.getDate()
    if (d === 31) return '/seasons/fog-wood.webp'
    return '/seasons/' + list[(d - 25) % list.length] + '.webp'
  }
  const dayOfYear = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000)
  // Local days are every other day (see isRemoteDay), so indexing straight
  // off dayOfYear would only ever land on even positions and half the
  // photos would never show. Halving first walks the whole list.
  return '/seasons/' + list[Math.floor(dayOfYear / 2) % list.length] + '.webp'
}

const SEASON_IMAGE = pickSeasonImage(SEASON)

// Christmas and winter don't have hand-picked photographs yet, so they
// pull from Pexels every day instead of every other day. Once six local
// ones exist for a season, add them to SEASON_IMAGES above and take the
// season out of this list -- it will then behave exactly like autumn.
const REMOTE_ONLY_SEASONS = [
  'christmas', 'winter',
  'earlyspring', 'spring', 'easter', 'latespring', 'summer', 'latesummer', 'earlyfall',
]
const IS_REMOTE_ONLY = REMOTE_ONLY_SEASONS.includes(SEASON)

// Because those seasons have no local picture to paint first, the header
// would start as flat colour on every open and then pop to a photo. To
// avoid that, today's Pexels answer is remembered in this browser and
// used straight away the next time the app opens the same day.
// (localStorage can be unavailable -- private mode, for instance -- so
// every read and write is wrapped in try/catch and simply does nothing.)
// The version number goes up whenever a season's search terms change
// (v2 on Nov 27 2026, v3 on Nov 29 for Christmas): a new name means any
// photo remembered under the old terms is ignored, so the new searches
// show up straight away.
const REMOTE_CACHE_KEY = 'sorter-season-photo-v3'
function localDayKey() {
  const n = new Date()
  return n.getFullYear() + '-' + (n.getMonth() + 1) + '-' + n.getDate()
}
function readCachedRemote() {
  try {
    const c = JSON.parse(window.localStorage.getItem(REMOTE_CACHE_KEY) || 'null')
    if (c && c.day === localDayKey() && c.season === SEASON && /^https:\/\//.test(c.url)) return c
  } catch (e) {}
  return null
}
const CACHED_REMOTE = IS_REMOTE_ONLY ? readCachedRemote() : null

// This season's six, in order, so tapping the quote can walk them. Empty
// outside autumn, which is what switches the tap-to-cycle off for the
// Dec-Aug look (where there's no photograph to cycle).
const LOCAL_IMAGES = SEASON_IMAGES[SEASON] || []

// Where today's pick sits in that list -- read back off the path
// pickSeasonImage already produced rather than recomputing the date rules,
// so the two can't drift apart. -1 (not found, e.g. on a Pexels day where
// SEASON_IMAGE is still the local fallback) is fine: the cycle just starts
// from the top.
const LOCAL_START_INDEX = LOCAL_IMAGES.indexOf(
  String(SEASON_IMAGE || '').split('/').pop().replace('.webp', '')
)

// Half the days pull a fresh photograph from Pexels instead of using one of
// the six local ones (see /api/season-image). Even day-of-year keeps the
// hand-picked six, odd asks the API -- so you get variety without losing
// the pictures you chose. The local image always paints first either way,
// so the header is never empty while the network does its thing, and any
// failure just leaves the local one in place.
//   ?image=local   keeps today local
//   ?image=remote  forces the API
//   ?image=<name>  pins one of the six (already handled above)
function isRemoteDay() {
  if (typeof window !== 'undefined') {
    const forced = new URLSearchParams(window.location.search).get('image')
    if (forced === 'remote') return true
    if (forced) return false
  }
  // Seasons with no local photographs are remote every day.
  if (IS_REMOTE_ONLY) return true
  const now = new Date()
  // Halloween night is the one date worth pinning: it always uses the
  // local fog photo rather than whatever the API happens to return.
  if (now.getMonth() === 9 && now.getDate() === 31) return false
  const dayOfYear = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000)
  return dayOfYear % 2 === 1
}

// Turns the chosen theme object into the :root { --navy: ...; } block
// that the rest of the CSS reads from.
// '#3A2A3E' -> '58,42,62', so the CSS can build rgba() scrims and the
// paper grain out of whatever the season's ink colour happens to be.
function hexToRgb(hex) {
  const h = hex.replace('#', '')
  return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)).join(',')
}

function themeCss(t) {
  const ink = hexToRgb(t.navy)
  // No photo outside autumn: --season-image resolves to `none`, the scrims
  // sit on the flat navy, and nothing else about the app changes.
  const first = SEASON_IMAGE || (CACHED_REMOTE && CACHED_REMOTE.url)
  const img = first ? 'url("' + first + '")' : 'none'
  return `
  :root{
    --navy:${t.navy};
    --dusty:${t.dusty};
    --sand:${t.sand};
    --cream:${t.cream};
    --navy-mid:${t.navyMid};
    --navy-light:${t.navyLight};
    --sand-dark:${t.sandDark};
    --accent:${t.accent};
    --done-opacity:${t.doneOpacity};
    --mic:${t.mic};
    --mic-fg:${t.micFg};
    --mic-glow:${t.micGlow};
    --ok-bg:${t.okBg};
    --ok-text:${t.okText};
    --err-bg:${t.errBg};
    --err-text:${t.errText};
    --ink-rgb:${ink};
    --season-image:${img};
    /* Photo-first scrims (Dec 3 2026). These used to be the season's ink
       colour at 80-96%, which tinted every photo red, teal or brown and
       hid most of it. Now they are plain black, the top of the photo is
       left clear, and the shade only builds where the words sit. The text
       shadow on .header does the rest of the readability work. */
    --scrim:linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,.36) 46%, rgba(0,0,0,.58) 66%, rgba(0,0,0,.70) 100%);
    --scrim-flat:linear-gradient(rgba(0,0,0,.42), rgba(0,0,0,.58));
    --scrim-wide:linear-gradient(100deg, rgba(0,0,0,.66) 0%, rgba(0,0,0,.46) 40%, rgba(0,0,0,0) 78%);
    --scrim-login:linear-gradient(180deg, rgba(0,0,0,.12) 0%, rgba(0,0,0,.34) 100%);
  }`
}

const CSS = `
  *{box-sizing:border-box;margin:0;padding:0}
  body{background-color:var(--cream);background-image:radial-gradient(rgba(var(--ink-rgb),.055) 1px,transparent 1px),radial-gradient(rgba(var(--ink-rgb),.04) 1px,transparent 1px);background-size:5px 5px,9px 9px;background-position:0 0,3px 4px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:var(--navy);-webkit-text-size-adjust:100%}
  button,input,select,textarea{font-family:inherit}
  /* Room at the bottom so the last row is never hidden behind the
     bottom bar. env(safe-area-inset-bottom) is the iPhone home-indicator
     strip; it is 0 everywhere else. */
  .app{max-width:600px;margin:0 auto;min-height:100vh;padding-bottom:calc(104px + env(safe-area-inset-bottom))}

  /* ── Header ────────────────────────────────────────────────────
     Two sizes. "hero" is the tall photograph on the Today screen, with
     the season line, the date and the quote sitting at the bottom of it.
     "compact" is the short bar every other screen gets, so lists start
     near the top. The photo is meant to be the main thing: the scrim is
     a light black shade toward the bottom plus a text shadow, enough to
     keep the words readable without tinting the picture. */
  .header{position:relative;background-color:var(--navy);background-image:var(--scrim),var(--season-image);background-size:cover,cover;background-position:center,center;background-repeat:no-repeat,no-repeat;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.55),0 0 14px rgba(0,0,0,.45);border-radius:0 0 14px 14px;padding:calc(18px + env(safe-area-inset-top)) 20px 18px}
  .header.hero{min-height:calc(270px + env(safe-area-inset-top));display:flex;flex-direction:column;justify-content:flex-end}
  .header.compact{background-image:var(--scrim-flat),var(--season-image);padding-top:calc(14px + env(safe-area-inset-top));padding-bottom:14px}
  .season-line{font-size:11px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:var(--sand);margin-bottom:6px}
  .date-line{font-size:31px;font-weight:600;letter-spacing:-.02em;line-height:1.05;color:#fff}
  /* Tappable -- see rerollQuote. The transparent tap highlight kills the grey
     flash iOS Safari paints over tapped elements; the :active dim is the
     replacement feedback. */
  .quote{font-size:14.5px;font-style:italic;line-height:1.4;color:var(--sand);margin-top:10px;max-width:520px;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:opacity .12s ease}
  .quote:active{opacity:.55}
  .quote:focus-visible{outline:2px solid var(--sand);outline-offset:4px;border-radius:4px}
  /* Shown only for quotes that carry an "original" (the authors who did not
     write in English). The original is the quote proper; this is the English
     underneath it -- upright, not italic, so the two do not blur together. */
  .quote-translation{display:block;font-style:normal;font-size:12.5px;line-height:1.4;color:var(--sand);opacity:.85;margin-top:4px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif}
  .quote-author{font-style:normal;font-size:12px;letter-spacing:.02em;color:var(--dusty);white-space:nowrap;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif}
  .screen-title{font-size:24px;font-weight:600;letter-spacing:-.01em;line-height:1.15;color:#fff}
  .screen-sub{font-size:12px;color:var(--dusty);margin-top:3px}
  .back-link{display:inline-flex;align-items:center;gap:4px;min-height:32px;background:none;border:none;color:var(--sand);font-size:14px;cursor:pointer;padding:0;margin-bottom:2px}
  /* Photo credit, top-right of the tall header. Only rendered when the
     photo came from Pexels. */
  .photo-credit{position:absolute;right:14px;top:calc(10px + env(safe-area-inset-top));font-size:10px;letter-spacing:.03em;color:#fff;opacity:.8;line-height:1.4;text-align:right;max-width:60%;text-shadow:0 1px 3px rgba(0,0,0,.6)}
  .photo-credit a{color:inherit;text-decoration:none;border-bottom:1px solid currentColor}

  /* ── Navigation ────────────────────────────────────────────────
     On a phone this is a bar fixed to the bottom of the screen, where a
     thumb reaches it. On a wide screen the same five buttons become a
     strip under the header instead (see the 900px block further down). */
  .nav{position:fixed;left:0;right:0;bottom:0;z-index:50;background:#fff;border-top:1px solid var(--sand-dark);display:flex;align-items:center;padding:6px 8px calc(6px + env(safe-area-inset-bottom))}
  .nav-btn{flex:1;min-height:52px;border:none;background:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;color:var(--navy-mid);font-size:11px;font-weight:500;cursor:pointer;-webkit-tap-highlight-color:transparent}
  .nav-btn.active{color:var(--navy);font-weight:700}
  .nav-plus-wrap{flex:1;display:flex;justify-content:center}
  .nav-plus{width:58px;height:58px;margin-top:-24px;border-radius:50%;border:4px solid var(--cream);background:var(--accent);color:var(--navy);display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}
  .nav-plus:active{transform:scale(.95)}

  .body{padding:18px 20px 0}

  /* ── Section headings ── */
  .sec-head{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:2px}
  .sec-title{font-size:22px;font-weight:600;color:var(--navy)}
  .sec-count{font-size:13px;color:var(--navy-mid)}
  .sec-label{font-size:12px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--navy-mid);margin:22px 0 2px}
  .cat-section{margin-bottom:18px;border-radius:10px;transition:background .15s,padding .15s}
  .cat-section.drag-over{background:var(--sand);padding:6px 10px}
  .cat-hdr{display:flex;align-items:center;gap:8px;width:100%;min-height:36px;background:none;border:none;cursor:pointer;padding:0}
  .cat-name{font-size:12px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--navy-mid)}
  .cat-count{font-size:12px;color:var(--navy-mid)}
  .cat-line{flex:1;height:1px;background:var(--sand-dark)}
  .cat-chev{display:flex;color:var(--navy-mid);transition:transform .15s}
  .cat-chev.open{transform:rotate(90deg)}

  /* ── Rows ──────────────────────────────────────────────────────
     One row = one check and the text. No boxes: a hairline under each
     row is enough to separate them. The check button is 44px square (the
     smallest comfortable tap target) even though the ring drawn inside
     it is only 26px. Tapping the text opens the row's sheet, which is
     where edit, move and delete live. */
  .task{display:flex;align-items:center;gap:6px;min-height:56px;border-bottom:1px solid var(--sand-dark);touch-action:pan-y}
  .task.dragging{opacity:.4}
  .task.bought{opacity:var(--done-opacity)}
  .chk{flex-shrink:0;width:44px;height:44px;margin-left:-9px;border:none;background:none;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;-webkit-tap-highlight-color:transparent}
  .ring{width:26px;height:26px;border-radius:50%;border:2px solid var(--navy-mid);display:flex;align-items:center;justify-content:center;transition:background .15s,border-color .15s}
  .ring.on{background:var(--navy);border-color:var(--navy);color:var(--sand)}
  .ring.add{border-style:dashed}
  .chk:active .ring{background:var(--sand)}
  .task-txt{flex:1;min-width:0;text-align:left;background:none;border:none;font-size:16px;line-height:1.35;color:var(--navy);padding:10px 0;cursor:pointer;overflow-wrap:anywhere;-webkit-tap-highlight-color:transparent}
  .task-txt.done{text-decoration:line-through;color:var(--navy-mid)}
  .row-link{flex-shrink:0;display:inline-flex;align-items:center;gap:3px;margin-left:8px;padding:4px 9px;border-radius:999px;background:var(--sand);color:var(--navy);font-size:12px;text-decoration:none;white-space:nowrap;-webkit-tap-highlight-color:transparent}
  .row-tag{flex-shrink:0;font-size:12px;color:var(--navy-mid);margin-left:8px;white-space:nowrap}
  .row-tag.today{background:var(--sand);color:var(--navy);border-radius:99px;padding:2px 9px;font-weight:600}
  /* Desktop only: drag a task onto another category. */
  .drag-handle{color:var(--navy-mid);font-size:16px;padding:0 6px 0 0;opacity:.7;user-select:none;line-height:1;touch-action:none;cursor:grab}
  .drag-handle:active{cursor:grabbing}
  /* The small x that is left on a few rows (History, the photo review). */
  .del{flex-shrink:0;width:44px;height:44px;margin-right:-12px;background:none;border:none;cursor:pointer;color:var(--navy-mid);font-size:20px;line-height:1;display:flex;align-items:center;justify-content:center}
  .empty{text-align:center;padding:30px 12px;color:var(--navy-mid);font-size:15px;line-height:1.5}
  .loading{text-align:center;padding:40px;color:var(--navy-mid);font-size:15px}

  /* ── Buttons ── */
  /* Quiet text button: "+ Add task", "+ Pick from This Week". */
  .link-btn{display:flex;align-items:center;gap:6px;min-height:48px;background:none;border:none;font-size:15px;font-weight:600;color:var(--navy);cursor:pointer;padding:0;-webkit-tap-highlight-color:transparent}
  /* Main action on a screen or sheet. */
  .dump-btn{width:100%;min-height:54px;padding:0 16px;background:var(--navy);color:#fff;border:none;border-radius:14px;font-size:17px;font-weight:700;cursor:pointer;transition:opacity .2s}
  .dump-btn:disabled{opacity:.4;cursor:not-allowed}
  .save-btn{min-height:46px;padding:0 20px;background:var(--navy);color:#fff;border:none;border-radius:12px;font-size:16px;font-weight:600;cursor:pointer}
  .save-btn:disabled{opacity:.4;cursor:not-allowed}
  /* Secondary action. */
  .picker-cancel{width:100%;min-height:50px;padding:0 16px;background:#fff;border:1px solid var(--sand-dark);border-radius:12px;font-size:15px;font-weight:600;color:var(--navy);cursor:pointer;margin-top:10px}
  /* Anything that removes things. */
  .danger-btn{width:100%;min-height:50px;padding:0 16px;background:#fff;border:1px solid var(--err-text);border-radius:12px;font-size:15px;font-weight:600;color:var(--err-text);cursor:pointer;margin-top:10px}

  /* ── Add forms (Sessions, lists, Thinkers, Gifts) ──
     Inputs are 16px on purpose: iPhone Safari zooms the whole page in
     when you tap into an input with smaller text. */
  .add-form{background:#fff;border-radius:14px;padding:14px;margin:4px 0 14px;border:1px solid var(--sand-dark)}
  .add-form input,.add-form select{width:100%;min-height:46px;padding:0 12px;border:1px solid var(--sand-dark);border-radius:10px;font-size:16px;background:var(--cream);color:var(--navy);outline:none;margin-bottom:8px}
  .add-form input:focus,.add-form select:focus,.sheet-input:focus,.login-card input:focus{border-color:var(--navy-mid)}
  .add-row{display:flex;gap:8px}
  .add-row select{margin-bottom:0;flex:1}
  .move-note{font-size:14px;color:var(--navy-mid);margin-bottom:10px;line-height:1.45}
  .session-note{border-left:3px solid var(--sand);padding:10px 14px;font-size:14px;color:var(--navy-mid);line-height:1.5;margin-bottom:8px;background:#fff;border-radius:0 10px 10px 0}

  /* ── Today: the "these have been sitting" card ── */
  .nudge{display:flex;align-items:center;gap:12px;width:100%;margin-top:22px;background:#fff;border:1px solid var(--sand-dark);border-radius:14px;padding:14px 16px;text-align:left;cursor:pointer;color:var(--navy)}
  .nudge-title{display:block;font-size:15px;font-weight:600;line-height:1.3}
  .nudge-desc{display:block;font-size:13px;line-height:1.4;color:var(--navy-mid);margin-top:2px}
  .nudge-chev{margin-left:auto;display:flex;color:var(--navy-mid)}

  /* ── More screen ── */
  .more-item{display:flex;align-items:center;gap:12px;width:100%;min-height:58px;background:none;border:none;border-bottom:1px solid var(--sand-dark);font-size:17px;color:var(--navy);cursor:pointer;text-align:left;padding:0;-webkit-tap-highlight-color:transparent}
  .more-count{margin-left:auto;font-size:14px;color:var(--navy-mid)}
  .more-chev{display:flex;color:var(--navy-mid)}
  .signout-btn{display:block;margin:26px auto 0;min-height:44px;background:none;border:none;color:var(--navy-mid);font-size:15px;cursor:pointer;text-decoration:underline}

  /* ── Sheets ────────────────────────────────────────────────────
     A sheet slides up over whatever you were looking at. Used for a
     row's actions, picking tasks for today, capture, and turning an idea
     into a task. Tapping the dimmed area behind it closes it. */
  .picker-overlay{position:fixed;inset:0;background:rgba(var(--ink-rgb),.6);z-index:100;display:flex;align-items:flex-end;justify-content:center}
  .picker-sheet{background:var(--cream);width:100%;max-width:600px;max-height:92vh;overflow-y:auto;border-radius:22px 22px 0 0;padding:10px 20px calc(24px + env(safe-area-inset-bottom))}
  .sheet-grab{width:40px;height:5px;border-radius:99px;background:var(--sand-dark);margin:0 auto 10px}
  .sheet-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:10px}
  .sheet-title{font-size:22px;font-weight:600;color:var(--navy)}
  .sheet-close{flex-shrink:0;min-height:44px;background:none;border:none;font-size:15px;color:var(--navy-mid);padding:0 0 0 12px;cursor:pointer}
  .sheet-input{width:100%;border:1px solid var(--sand-dark);border-radius:12px;background:#fff;padding:12px 14px;font-size:16px;line-height:1.45;color:var(--navy);resize:none;outline:none}
  .sheet-label{font-size:12px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--navy-mid);margin:18px 0 8px}
  .sheet-note{font-size:14px;line-height:1.45;color:var(--navy-mid);margin-bottom:6px}
  .picker-task-preview{font-size:16px;line-height:1.4;color:var(--navy);background:#fff;border-radius:12px;padding:12px 14px;margin-bottom:14px;border:1px solid var(--sand-dark)}
  .picker-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .picker-cat{min-height:46px;padding:0 12px;background:#fff;border:1px solid var(--sand-dark);border-radius:10px;font-size:14px;color:var(--navy);cursor:pointer;text-align:left;transition:background .15s}
  .picker-cat.active{background:var(--navy);color:#fff;border-color:var(--navy)}
  @media (hover:hover){ .picker-cat:hover{background:var(--navy);color:#fff;border-color:var(--navy)} }

  /* ── Capture sheet ── */
  .dump-hint{font-size:14px;color:var(--navy-mid);line-height:1.45;margin-bottom:10px}
  .dump-area{min-height:132px}
  .cap-controls{display:flex;align-items:center;justify-content:center;gap:28px;padding:16px 0 4px}
  .cap-spacer{width:52px;height:52px}
  /* The recording colours come from the theme (--mic / --mic-fg /
     --mic-glow), because one fixed red does not read against every
     season's ink. */
  .mic-btn{flex-shrink:0;width:84px;height:84px;border-radius:50%;border:none;background:var(--navy);color:var(--sand);cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background .2s, transform .1s;position:relative}
  .mic-btn:active{transform:scale(.95)}
  .mic-btn.listening{background:var(--mic);color:var(--mic-fg);animation:mic-pulse 1.4s ease-in-out infinite}
  .mic-btn.listening::after{content:'';position:absolute;inset:-6px;border-radius:50%;border:2px solid rgba(var(--mic-glow),.45);animation:mic-ripple 1.4s ease-in-out infinite}
  @keyframes mic-pulse{0%,100%{box-shadow:0 0 0 0 rgba(var(--mic-glow),.4)}50%{box-shadow:0 0 0 10px rgba(var(--mic-glow),0)}}
  @keyframes mic-ripple{0%{transform:scale(1);opacity:1}100%{transform:scale(1.4);opacity:0}}
  .mic-label{font-size:13px;color:var(--navy-mid);text-align:center;min-height:18px;margin-bottom:12px}
  .camera-btn{flex-shrink:0;width:52px;height:52px;border-radius:50%;border:1.5px solid var(--navy-mid);background:#fff;color:var(--navy);cursor:pointer;display:flex;align-items:center;justify-content:center;transition:transform .1s}
  .camera-btn:active{transform:scale(.93)}
  .camera-btn:disabled{opacity:.5;cursor:not-allowed}
  .review-pill{flex-shrink:0;background:var(--sand);color:var(--navy);padding:3px 9px;border-radius:99px;font-size:12px;white-space:nowrap}
  .task-edit{flex:1;min-width:0;font-size:16px;line-height:1.4;color:var(--navy);border:none;border-bottom:1.5px solid var(--navy-mid);background:transparent;outline:none;padding:6px 0;border-radius:0}
  .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:14px;text-align:center}
  .ok{background:var(--ok-bg);color:var(--ok-text)}
  .err{background:var(--err-bg);color:var(--err-text)}

  /* ── Toast ─────────────────────────────────────────────────────
     The small bar that appears above the bottom bar after you check or
     delete something, with Undo on it for a few seconds. */
  .toast{position:fixed;left:16px;right:16px;bottom:calc(92px + env(safe-area-inset-bottom));max-width:568px;margin:0 auto;z-index:120;background:var(--navy);color:#fff;border-radius:14px;padding:4px 6px 4px 18px;min-height:52px;display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:15px;box-shadow:0 6px 20px rgba(0,0,0,.28)}
  .toast-undo{flex-shrink:0;min-height:44px;background:none;border:none;color:var(--sand);font-size:15px;font-weight:700;padding:0 14px;cursor:pointer}

  /* ── History ── */
  .history-item{display:flex;align-items:center;gap:10px;min-height:60px;padding:8px 0;border-bottom:1px solid var(--sand-dark)}
  .history-content{flex:1;min-width:0}
  .history-text{font-size:15px;line-height:1.35;color:var(--navy);margin-bottom:5px;overflow-wrap:anywhere}
  .history-meta{font-size:12px;color:var(--navy-mid);display:flex;gap:8px;align-items:center;flex-wrap:wrap}
  /* Category pill for completed tasks */
  .history-cat{background:var(--sand);color:var(--navy);padding:2px 8px;border-radius:99px;font-size:11px}
  /* "Session" pill for completed sessions -- outlined to tell it apart */
  .history-session{background:transparent;color:var(--navy-mid);border:1px solid var(--navy-mid);padding:1px 8px;border-radius:99px;font-size:11px}
  .history-date{font-size:12px;color:var(--navy-mid)}
  .history-section{font-size:12px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--navy-mid);margin:24px 0 4px}
  .history-declined{background:var(--err-bg);color:var(--err-text);padding:2px 8px;border-radius:99px;font-size:11px}
  .restore-btn{flex-shrink:0;min-height:36px;background:none;border:1px solid var(--navy-mid);color:var(--navy);border-radius:99px;font-size:13px;padding:0 12px;cursor:pointer;white-space:nowrap}

  /* ── Thinkers and Gifts rows ── */
  .thinker-info,.gift-info{flex:1;min-width:0;cursor:pointer;padding:10px 0;background:none;border:none;text-align:left;color:inherit}
  .thinker-name{font-size:16px;font-weight:600;color:var(--navy);line-height:1.35}
  .thinker-meta,.gift-meta{font-size:13px;color:var(--navy-mid);line-height:1.45}
  .thinker-link,.gift-link{font-size:13px;color:var(--navy-mid);text-decoration:underline;word-break:break-all;line-height:1.45;display:inline-block}
  /* Gifts are FOR OTHER PEOPLE, not Ana's own Wishlist. The recipient
     sits above the item so the eye lands on the person first. */
  .gift-recipient{font-size:11px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:var(--navy-mid);line-height:1.6}
  .gift-item{font-size:16px;font-weight:600;color:var(--navy);line-height:1.35}
  .gift-item.bought{text-decoration:line-through;color:var(--navy-mid)}

  /* ── Triage (review) screen ──
     One item at a time with three decisions, in plain words. */
  .triage-top{display:flex;justify-content:flex-end;align-items:center;margin-bottom:10px;min-height:20px}
  .triage-count{font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--navy-mid)}
  .triage-card{background:#fff;border:1px solid var(--sand-dark);border-radius:14px;padding:18px 16px;margin-bottom:14px}
  .triage-text{font-size:17px;line-height:1.45;color:var(--navy);margin-bottom:12px;overflow-wrap:anywhere}
  .triage-meta{display:flex;gap:8px;align-items:center;font-size:13px;color:var(--navy-mid)}
  .triage-intro{font-size:14px;color:var(--navy-mid);line-height:1.5;margin-bottom:14px}
  .triage-question{font-size:14px;color:var(--navy-mid);margin-bottom:8px}
  .triage-actions{display:flex;flex-direction:column;gap:8px}
  .triage-btn{display:flex;align-items:flex-start;gap:12px;width:100%;text-align:left;padding:13px 14px;border-radius:12px;cursor:pointer;border:1px solid var(--sand-dark);background:#fff;color:var(--navy)}
  .triage-btn:active{transform:scale(.98)}
  .triage-btn:disabled{opacity:.5;cursor:not-allowed}
  .triage-label{display:block;font-size:16px;font-weight:600;line-height:1.3}
  .triage-desc{display:block;font-size:13px;line-height:1.45;margin-top:2px;opacity:.9}
  .triage-btn.keep{background:var(--navy);border-color:var(--navy);color:#fff}
  .triage-btn.letgo{color:var(--err-text);border-color:var(--err-text)}
  .triage-skip{display:block;width:100%;margin-top:14px;min-height:44px;background:none;border:none;color:var(--navy-mid);font-size:15px;text-decoration:underline;cursor:pointer}

  /* ── Login screen ──
     Shown whenever there is no active Supabase session. */
  .login-wrap{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background-color:var(--cream);background-image:var(--scrim-login),var(--season-image);background-size:cover,cover;background-position:center,center;background-repeat:no-repeat,no-repeat}
  .login-card{background:#fff;border:1px solid var(--sand-dark);border-radius:16px;padding:32px 28px;width:100%;max-width:380px}
  .login-eyebrow{font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:var(--navy-mid);margin-bottom:4px}
  .login-title{font-size:30px;font-weight:700;color:var(--navy);letter-spacing:-.02em;margin-bottom:18px}
  .login-card input{width:100%;min-height:48px;padding:0 13px;border:1px solid var(--sand-dark);border-radius:10px;font-size:16px;background:var(--cream);color:var(--navy);outline:none;margin-bottom:10px}
  .login-btn{width:100%;min-height:50px;background:var(--navy);color:#fff;border:none;border-radius:12px;font-size:16px;font-weight:600;cursor:pointer;transition:opacity .2s}
  .login-btn:disabled{opacity:.5;cursor:not-allowed}
  .login-err{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:14px;text-align:center;background:var(--err-bg);color:var(--err-text)}
  .login-wrap .loading{color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.6)}
  .login-help{font-size:14px;color:var(--navy-mid);line-height:1.5;margin:-6px 0 14px}
  .login-help-email{font-weight:600;color:var(--navy);margin-top:-8px}
  .login-link{display:block;width:100%;min-height:44px;margin-top:6px;background:none;border:none;color:var(--navy-mid);font-size:14px;text-decoration:underline;cursor:pointer}

  /* ── Wide screens (the XPS) ────────────────────────────────────
     Same app, more room: the bottom bar becomes a strip under the
     header, tasks flow into two columns, and sheets float in the middle
     of the screen instead of rising from the bottom edge. */
  @media (min-width: 900px){
    .app{max-width:1200px;padding:0 24px 48px}
    .header{padding:26px 32px 22px;background-image:var(--scrim-wide),var(--season-image)}
    .header.hero{min-height:230px}
    .header.compact{background-image:var(--scrim-flat),var(--season-image);padding:18px 32px}
    .date-line{font-size:38px}
    .quote{font-size:16px}
    .photo-credit{right:32px;top:14px;font-size:11px}
    .nav{position:sticky;top:0;bottom:auto;border-top:none;border-bottom:1px solid var(--sand-dark);border-radius:0 0 12px 12px;padding:4px 20px;gap:4px}
    .nav-btn{flex:none;flex-direction:row;gap:8px;min-height:48px;padding:0 16px;font-size:14px}
    .nav-plus-wrap{flex:none;order:9;margin-left:auto}
    .nav-plus{margin-top:0;width:44px;height:44px;border-width:0}
    .body{padding:26px 32px 0}
    .tasks-grid{column-count:2;column-gap:40px}
    .tasks-grid .cat-section{break-inside:avoid;display:inline-block;width:100%}
    .narrow{max-width:720px}
    .picker-overlay{align-items:center}
    .picker-sheet{border-radius:22px;padding-bottom:24px}
    .sheet-grab{display:none}
    .toast{bottom:28px}
  }
  @media (min-width: 1500px){
    .tasks-grid{column-count:3}
  }
`

// ── Dates ────────────────────────────────────────────────────────────
// "2026-11-16" for a Date, in the phone's own time zone. This is the
// format the `today_on` column stores, and comparing two of these
// strings is how the app asks "is this the same calendar day?".
function localDateStr(d) {
  const pad = n => String(n).padStart(2, '0')
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
}

// A new row for the `tasks` table. Anything filed under the "Today"
// category is stamped with today's date, so the app knows which day it
// was meant for and can move it along tomorrow (see the rollover in the
// data load).
function newTaskRow(text, cat) {
  return { text, cat, done: false, today_on: cat === 'Today' ? localDateStr(new Date()) : null }
}

// Oldest first -- the order every list in the app uses.
function byCreated(a, b) {
  return new Date(a.created_at) - new Date(b.created_at)
}

// Whole days from one date to another, ignoring the time of day.
function daysBetween(from, to) {
  const a = new Date(from.getFullYear(), from.getMonth(), from.getDate())
  const b = new Date(to.getFullYear(), to.getMonth(), to.getDate())
  return Math.round((b - a) / DAY_MS)
}

// The next time a given month/day comes round (today counts).
// Months count from 0 in JavaScript, so October is 9.
function nextOccurrence(now, month, day) {
  const thisYear = new Date(now.getFullYear(), month, day)
  return daysBetween(now, thisYear) >= 0 ? thisYear : new Date(now.getFullYear() + 1, month, day)
}

// "10 days to Thanksgiving" / "1 day to Thanksgiving" / the day itself.
function countdown(days, what, onTheDay) {
  if (days === 0) return onTheDay
  return days + (days === 1 ? ' day to ' : ' days to ') + what
}

// First Sunday of Advent: the fourth Sunday before Christmas Day.
function adventStart(year) {
  const weekday = new Date(year, 11, 25).getDay()        // 0 = Sunday
  const sundayBefore = 25 - (weekday === 0 ? 7 : weekday)  // last Sunday before Dec 25
  return new Date(year, 11, sundayBefore - 21)             // three weeks before that
}

// ── The season line ──────────────────────────────────────────────────
// The small line above the date on the Today screen: where we are in
// the year and how long until the next thing worth looking forward to.
// It follows the theme (so ?theme=christmas previews a Christmas line)
// and counts from the real date.
function seasonLine(now) {
  const y = now.getFullYear()
  const m = now.getMonth()
  const d = now.getDate()
  const until = (month, day) => daysBetween(now, nextOccurrence(now, month, day))

  if (SEASON === 'hallows') {
    return 'Halloween week · ' + countdown(until(9, 31), 'Halloween', 'Happy Halloween')
  }
  if (SEASON === 'autumn') {
    if (m === 10) {
      const tg = thanksgivingDay(y)
      if (d <= tg) return 'Late autumn · ' + countdown(tg - d, 'Thanksgiving', 'Happy Thanksgiving')
      return 'Late autumn'
    }
    return 'Autumn · ' + countdown(until(9, 31), 'Halloween', 'Happy Halloween')
  }
  if (SEASON === 'christmas') {
    // Dec 26 - Jan 6: the twelve days, counting to Epiphany.
    if ((m === 11 && d > 25) || (m === 0 && d <= 6)) {
      return 'Christmastide · ' + countdown(until(0, 6), 'Epiphany', 'Epiphany')
    }
    const label = (m === 11 || m === 10) && daysBetween(adventStart(y), now) >= 0 ? 'Advent' : 'Christmas season'
    return label + ' · ' + countdown(until(11, 25), 'Christmas', 'Merry Christmas')
  }
  if (SEASON === 'winter') {
    const label = m === 0 ? 'Deep winter' : m === 1 ? 'Late winter' : 'Winter'
    return label + ' · ' + countdown(until(2, 20), 'spring', 'First day of spring')
  }
  if (SEASON === 'earlyfall') {
    return 'Early autumn · ' + countdown(until(9, 31), 'Halloween', 'Happy Halloween')
  }
  if (SEASON === 'easter') {
    const sinceEaster = daysBetween(easterSunday(y), now)
    if (sinceEaster === 0) return 'Easter Sunday · He is risen'
    if (sinceEaster === 7) return 'Divine Mercy Sunday'
    return 'Easter week · ' + countdown(7 - sinceEaster, 'Divine Mercy Sunday', 'Divine Mercy Sunday')
  }
  // Lent (Ash Wednesday, 46 days before Easter, up to Easter) takes over
  // the line in either spring and counts down to Easter instead.
  const toEaster = daysBetween(now, easterSunday(y))
  if ((SEASON === 'earlyspring' || SEASON === 'spring') && toEaster > 0 && toEaster <= 46) {
    return 'Lent · ' + countdown(toEaster, 'Easter', 'Happy Easter')
  }
  if (SEASON === 'earlyspring') return 'Early spring · ' + countdown(until(2, 20), 'spring', 'First day of spring')
  if (SEASON === 'spring') return 'Spring · ' + countdown(until(5, 21), 'summer', 'First day of summer')
  if (SEASON === 'latespring') return 'Early summer · ' + countdown(until(5, 21), 'summer', 'First day of summer')
  if (SEASON === 'summer') return (m === 5 ? 'Midsummer' : 'High summer')
  if (SEASON === 'latesummer') return 'Late summer · ' + countdown(until(8, 1), 'September', 'September')
  // The original navy (only seen via ?theme=default now).
  if (m >= 2 && m <= 4) return 'Spring · ' + countdown(until(5, 21), 'summer', 'First day of summer')
  if (m >= 5 && m <= 7) return 'Summer · ' + countdown(until(8, 1), 'autumn', 'First day of autumn')
  return ''
}

// ── Icons ────────────────────────────────────────────────────────────
// Small line drawings instead of emoji, so they take the season's
// colours and look the same on the iPhone and the XPS. Each entry is
// the inside of an <svg>; <Icon name="sun" /> draws one.
// aria-hidden keeps screen readers from reading the drawing out -- the
// button it sits in carries the words.
const ICONS = {
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4" /></>,
  list: <><path d="M9 6h11M9 12h11M9 18h11" /><circle cx="4.5" cy="6" r="1" /><circle cx="4.5" cy="12" r="1" /><circle cx="4.5" cy="18" r="1" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  hourglass: <path d="M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9" />,
  more: <><circle cx="5" cy="12" r="1.2" /><circle cx="12" cy="12" r="1.2" /><circle cx="19" cy="12" r="1.2" /></>,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  chevron: <path d="M9 6l6 6-6 6" />,
  back: <path d="M15 6l-6 6 6 6" />,
  mic: <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21M8.5 21h7" /></>,
  stop: <rect x="7" y="7" width="10" height="10" rx="1.5" />,
  camera: <><path d="M4 8h3l1.5-2h7L17 8h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></>,
  play: <path d="M8 5.5v13l10.5-6.5z" />,
}

function Icon({ name, size = 24, stroke = 1.8 }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
      {ICONS[name]}
    </svg>
  )
}

// How long the Undo bar stays up after a check or a delete.
const UNDO_MS = 5000

// Finish a delete that is still waiting behind the Undo bar, right now.
// `ref` is the component's pendingDelete ref (see softDelete).
function flushDelete(ref) {
  const pending = ref.current
  if (!pending) return
  clearTimeout(pending.timer)
  ref.current = null
  pending.commit()
}

// The theme's :root block goes first so every var(--…) below it resolves.
// Built once when the file loads — the season doesn't change mid-visit.
// Fraunces carries the display surfaces -- the date, the header quote,
// screen and section titles, the login title. Everything else keeps the
// interface font. Loaded from Google Fonts in public/index.html.
const DISPLAY_FACE_CSS = `
  .date-line,.quote,.screen-title,.sec-title,.sheet-title,.login-title{font-family:'Fraunces',Georgia,'Times New Roman',serif}
`

// ── Christmas string lights ─────────────────────────────────────────
// A strand of bulbs strung across the top of the Today photograph, only
// during the Christmas season. The wire is one SVG curve that stretches to
// the header's width; the bulbs are plain coloured shapes placed at the
// low point of each loop, glowing and twinkling gently out of step.
// People who've asked their phone to cut down on motion get the lights
// without the twinkle.
const LIGHTS_CSS = `
  .lights{position:absolute;left:0;right:0;top:env(safe-area-inset-top);height:46px;pointer-events:none;z-index:1}
  .lights-wire{position:absolute;inset:0 0 auto 0;width:100%;height:30px}
  .bulb{position:absolute;top:15px;width:11px;height:17px;margin-left:-5.5px;border-radius:50% 50% 50% 50% / 42% 42% 58% 58%;animation:twinkle 3.2s ease-in-out infinite}
  .bulb::before{content:'';position:absolute;top:-4px;left:3px;width:5px;height:5px;border-radius:1px;background:#3b3b36}
  .bulb.r{background:#E0453F;box-shadow:0 0 10px 3px rgba(224,69,63,.75)}
  .bulb.g{background:#F2C14E;box-shadow:0 0 10px 3px rgba(242,193,78,.75)}
  .bulb.e{background:#3FA066;box-shadow:0 0 10px 3px rgba(63,160,102,.7)}
  .bulb.w{background:#FFF4DA;box-shadow:0 0 10px 3px rgba(255,244,218,.8)}
  @keyframes twinkle{0%,100%{opacity:1}50%{opacity:.55}}
  @media (prefers-reduced-motion: reduce){ .bulb{animation:none} }
  /* The Pexels credit normally sits top-right; move it under the strand. */
  .header.festive .photo-credit{top:calc(48px + env(safe-area-inset-top))}
  @media (min-width: 900px){
    .lights{top:0}
    .header.festive .photo-credit{top:50px}
  }
`

// How many bulbs: one loop roughly every 40px of a phone screen, more on
// the XPS. Worked out once when the app loads.
const BULB_COUNT = typeof window !== 'undefined' && window.innerWidth >= 900 ? 22 : 9
const BULB_COLOURS = ['r', 'g', 'e', 'w']

function StringLights() {
  const n = BULB_COUNT
  // One gentle loop between each pair of hooks: a quadratic curve that
  // dips from y=6 down and back up. Its lowest point is at y=16, which is
  // where each bulb hangs (top:15px in the CSS).
  let d = 'M0,6'
  for (let i = 0; i < n; i++) {
    const x0 = (i / n) * 100, x1 = ((i + 1) / n) * 100
    d += ` Q${(x0 + x1) / 2},26 ${x1},6`
  }
  return (
    <div className="lights" aria-hidden="true">
      <svg className="lights-wire" viewBox="0 0 100 30" preserveAspectRatio="none">
        <path d={d} fill="none" stroke="#2a2a26" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
      </svg>
      {Array.from({ length: n }, (_, i) => (
        <span
          key={i}
          className={`bulb ${BULB_COLOURS[i % BULB_COLOURS.length]}`}
          style={{ left: `${((i + 0.5) / n) * 100}%`, animationDelay: `${(i * 0.73) % 3.2}s` }}
        />
      ))}
    </div>
  )
}

const STYLES = themeCss(THEME) + CSS + DISPLAY_FACE_CSS + (SEASON === 'christmas' ? LIGHTS_CSS : '')

// Forgot-password progress, kept in localStorage so an iOS reload while
// Ana is in Gmail fetching the code doesn't throw her back to the start.
// Expires after an hour, which is how long Supabase's code lasts.
const RESET_KEY = 'sorter-password-reset'
const RESET_TTL_MS = 60 * 60 * 1000
function loadResetState() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(RESET_KEY) || 'null')
    if (saved && saved.step && Date.now() - saved.at < RESET_TTL_MS) {
      return { step: saved.step, email: saved.email || '' }
    }
  } catch (e) {}
  return { step: null, email: '' }
}
function saveResetState(step, email) {
  try {
    if (step) window.localStorage.setItem(RESET_KEY, JSON.stringify({ step, email, at: Date.now() }))
    else window.localStorage.removeItem(RESET_KEY)
  } catch (e) {}
}

export default function App() {
  // ── Auth state ───────────────────────────────────────────────────
  // session is `undefined` while we check for a saved login,
  // `null` when logged out, and a session object when logged in.
  const [session, setSession] = useState(undefined)
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [loginError, setLoginError] = useState(null)
  // Forgot-password flow. `resetStep` is null on the normal login screen,
  // then 'email' → 'code' → 'newpw'. It's saved in localStorage because
  // iOS may reload the home-screen app while Ana is in Gmail copying the
  // code, and she should land back on the same step. See loadResetState.
  const [resetStep, setResetStep] = useState(() => loadResetState().step)
  const [resetEmail, setResetEmail] = useState(() => loadResetState().email)
  const [resetCode, setResetCode] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [newPassword2, setNewPassword2] = useState('')
  const [resetNote, setResetNote] = useState(null)
  const [resetBusy, setResetBusy] = useState(false)
  // Set only when a Pexels photo is actually on screen. Pexels asks for a
  // visible credit, and it's the right thing anyway -- somebody took it.
  const [photoCredit, setPhotoCredit] = useState(
    CACHED_REMOTE ? { name: CACHED_REMOTE.name, url: CACHED_REMOTE.creditUrl } : null
  )
  const [loggingIn, setLoggingIn] = useState(false)

  const [tasks, setTasks] = useState([])
  const [sessions, setSessions] = useState([])
  const [doneTasks, setDoneTasks] = useState([])
  // doneSessions mirrors doneTasks — completed sessions live here
  const [doneSessions, setDoneSessions] = useState([])
  // ── Lists (Ideas / Wishlist / Media) ─────────────────────────────
  // All three tabs share the `lists` table, split by `list_type`.
  // listItems holds the active (not-done) rows per type; doneMedia
  // holds finished media only — ideas/wishlist never go "done", they
  // just get deleted when checked (see toggleListItem).
  const [listItems, setListItems] = useState({ ideas: [], wishlist: [], media: [] })
  const [doneMedia, setDoneMedia] = useState([])
  const [showAddList, setShowAddList] = useState(false)
  const [newListText, setNewListText] = useState('')
  const listInputRef = useRef(null)
  // ── Thinkers ───────────────────────────────────────────────────
  // Reference list only — no done state. `thinkerForm` backs the
  // add/edit form; `editingThinkerId` is null when adding a new
  // thinker, or the row id when the form is pre-filled for editing.
  const [thinkers, setThinkers] = useState([])
  const [showAddThinker, setShowAddThinker] = useState(false)
  const [editingThinkerId, setEditingThinkerId] = useState(null)
  const [thinkerForm, setThinkerForm] = useState({ name: '', source: '', topic: '', url: '', handle: '' })
  const thinkerNameRef = useRef(null)

  // ── Gifts ──────────────────────────────────────────────────────
  // Gifts FOR OTHER PEOPLE — deliberately separate from Wishlist,
  // which is Ana's own list. Added by hand here, and by the Telegram
  // agent writing to the same `gifts` table. Uses the Thinkers-style
  // add/edit form rather than inline editing: too many fields.
  const [gifts, setGifts] = useState([])
  const [showAddGift, setShowAddGift] = useState(false)
  const [editingGiftId, setEditingGiftId] = useState(null)
  const [giftForm, setGiftForm] = useState(EMPTY_GIFT_FORM)
  // Set while a Wishlist item is being moved into Gifts: the id of the
  // Wishlist row to remove once the new gift is saved. null otherwise.
  const [movingWishlistId, setMovingWishlistId] = useState(null)
  const giftRecipientRef = useRef(null)
  // ── Triage queue ───────────────────────────────────────────────
  // declinedItems: tasks/sessions/list rows Ana declined in triage. They
  // leave the normal tabs (and Guy's reads) and show in History instead,
  // where Restore brings them back. Each row carries a `_kind` tag
  // ('task' | 'session' | 'list') so we know which table it lives in.
  // The queue itself isn't stored — it's worked out from the loaded
  // tabs on every render (see `triageQueue` further down).
  const [declinedItems, setDeclinedItems] = useState([])
  // How many items were in the queue when Ana opened triage, so the
  // counter can say "3 of 75" while the queue shrinks underneath it.
  const [triageStartCount, setTriageStartCount] = useState(0)
  // True while a triage button's database write is in flight — stops a
  // double-tap from deciding the next card by accident.
  const [triageBusy, setTriageBusy] = useState(false)
  const [loading, setLoading] = useState(true)
  // Which screen is showing. The app opens on Today.
  const [activeTab, setActiveTab] = useState('today')
  const [showAdd, setShowAdd] = useState(false)
  const [newText, setNewText] = useState('')
  const [newCat, setNewCat] = useState('This Week')
  const [collapsed, setCollapsed] = useState({})
  const [dumpText, setDumpText] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [status, setStatus] = useState(null)
  // ── Photo capture (dump view) ─────────────────────────────────────
  // reviewItems is null when there's nothing pending review, or an array
  // of extracted rows once a photo has been processed — photo results
  // are NOT auto-inserted like text dumps are; Ana reviews/edits/removes
  // first, then "Add all" commits them.
  const [reviewItems, setReviewItems] = useState(null)
  const photoInputRef = useRef(null)
  const [showAddSession, setShowAddSession] = useState(false)
  const [newSessionText, setNewSessionText] = useState('')
  // ── Sheets and the Undo bar ─────────────────────────────────────
  // sheet: which row's sheet is open ({ kind, id, listType }) or null.
  // sheetText: the text being edited in that sheet.
  const [sheet, setSheet] = useState(null)
  const [sheetText, setSheetText] = useState('')
  const [showPick, setShowPick] = useState(false)       // "Pick for today" sheet
  const [showCapture, setShowCapture] = useState(false) // the + sheet
  // toast: { msg, undo } while the bar is up, null otherwise.
  const [toast, setToast] = useState(null)
  const toastTimer = useRef(null)
  // A delete that is waiting behind the Undo bar (see softDelete).
  const pendingDelete = useRef(null)
  // Today's date as "2026-11-16". Worked out on every render, so a tab
  // left open overnight is right the next time it draws.
  const todayStr = localDateStr(new Date())
  // Bumped when the app comes back to the front, purely to make it
  // redraw -- so a phone that slept through midnight wakes up on the
  // new day instead of showing yesterday's list.
  const [, setWakeCount] = useState(0)

  // A random quote for the header, chosen once when the app loads.
  // The lazy initializer (() => ...) means it's picked a single time
  // per page load — not re-rolled on every keystroke or re-render — so
  // each refresh gives you a fresh quote. Tapping the quote also rolls
  // a new one (see rerollQuote below).
  const [quote, setQuote] = useState(() => QUOTES[Math.floor(Math.random() * QUOTES.length)])
  // Where the tap-to-cycle has got to. Starts on whatever is showing, so
  // the first tap always moves you somewhere new.
  const photoIndex = useRef(LOCAL_START_INDEX >= 0 ? LOCAL_START_INDEX : 0)

  // Tap the header quote to get another one. This picks from every
  // quote except the current one, so the quote is guaranteed to change
  // — landing on the same one again would just read as a broken tap.
  function rerollQuote() {
    setQuote(current => {
      const others = QUOTES.filter(q => q !== current)
      return others[Math.floor(Math.random() * others.length)]
    })
    cycleSeasonPhoto()
  }

  // The picture behind the quote moves with it, so one tap refreshes the
  // whole header instead of changing the text under a picture that sits
  // still.
  //
  // This always walks the six LOCAL photographs, never the API: they're
  // already on disk, so it's instant and costs nothing even on a day the
  // header came from Pexels. Tapping on a Pexels day therefore moves you
  // off that photo and onto one of yours -- reloading brings the day's
  // Pexels photo back. The credit line is cleared on the way, since it no
  // longer describes what's on screen.
  function cycleSeasonPhoto() {
    if (LOCAL_IMAGES.length < 2) return
    photoIndex.current = (photoIndex.current + 1) % LOCAL_IMAGES.length
    const next = '/seasons/' + LOCAL_IMAGES[photoIndex.current] + '.webp'
    // Preload before swapping so the header never shows a half-drawn
    // picture on the first pass through the set. After that they're in the
    // browser cache and this is instantaneous.
    const img = new Image()
    img.onload = () => {
      document.documentElement.style.setProperty('--season-image', 'url("' + next + '")')
      setPhotoCredit(null)
    }
    img.src = next
  }

  // Desktop drag state
  const [dragId, setDragId] = useState(null)
  const [dragOverCat, setDragOverCat] = useState(null)
  const dragIdRef = useRef(null)

  // The Ideas row being promoted to a task or session — set while the
  // "Make this a…" sheet is open, null otherwise.
  const [promotingIdea, setPromotingIdea] = useState(null)

  // ── Voice input state ──────────────────────────────────────────
  const [isListening, setIsListening] = useState(false)
  const recognitionRef = useRef(null)
  const baseTextRef = useRef('')
  const speechSupported = typeof window !== 'undefined' &&
    !!(window.SpeechRecognition || window.webkitSpeechRecognition)

  const scrollInterval = useRef(null)
  const inputRef = useRef(null)
  const sessionInputRef = useRef(null)

  // BUG FIX: "is this a touch device?" used to check whether the screen
  // CAN be touched — which is true on touchscreen laptops like the XPS,
  // so mouse drag-and-drop got disabled on desktop. Now we ask the
  // browser "is this a phone-style device?" (no mouse hover, imprecise
  // pointer). A touchscreen laptop with a mouse/trackpad answers no,
  // so the drag handle works there again.
  const isTouch = useRef(
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(hover: none) and (pointer: coarse)').matches
  )

  // ── Auth: check for a saved login and listen for changes ─────────
  // Supabase saves your login in the browser, so you stay signed in
  // between visits — you won't have to type your password every time.
  useEffect(() => {
    // Let the iPhone status bar take the season's colour too.
    const themeMeta = document.querySelector('meta[name="theme-color"]')
    if (themeMeta) themeMeta.setAttribute('content', THEME.navy)
    // And the icon: the browser tab updates right away. On iPhone the
    // home-screen icon is copied once, at "Add to Home Screen", so the
    // seasonal one only shows there if the app is re-added that season.
    const iconLink = document.querySelector('link[rel="icon"]')
    if (iconLink) iconLink.setAttribute('href', '/icons/' + SEASON + '-192.png')
    const touchLink = document.querySelector('link[rel="apple-touch-icon"]')
    if (touchLink) touchLink.setAttribute('href', '/icons/' + SEASON + '-180.png')

    // On a remote day, ask /api/season-image for today's photograph and
    // swap it in once it has actually finished loading -- preloading first
    // means the header goes straight from the local picture to the new one
    // instead of showing a half-drawn image. If anything at all goes wrong,
    // we simply never swap and the local picture stays.
    let cancelled = false
    // Skipped when today's photo is already remembered (CACHED_REMOTE) --
    // it's on screen already, so there is nothing to fetch.
    if ((SEASON_IMAGE || IS_REMOTE_ONLY) && isRemoteDay() && !CACHED_REMOTE) {
      // v=3 matches REMOTE_CACHE_KEY: a different address means Vercel's
      // day-long cache of the old answer isn't served either.
      fetch('/api/season-image?season=' + SEASON + '&v=3')
        .then(r => (r.ok ? r.json() : null))
        .then(d => {
          if (cancelled || !d || !d.ok || !d.url) return
          const img = new Image()
          img.onload = () => {
            if (cancelled) return
            document.documentElement.style.setProperty('--season-image', 'url("' + d.url + '")')
            setPhotoCredit({ name: d.photographer, url: d.photographerUrl })
            // Remember it for the rest of today (remote-only seasons).
            if (IS_REMOTE_ONLY) {
              try {
                window.localStorage.setItem(REMOTE_CACHE_KEY, JSON.stringify({
                  day: localDayKey(), season: SEASON, url: d.url,
                  name: d.photographer, creditUrl: d.photographerUrl,
                }))
              } catch (e) {}
            }
          }
          img.src = d.url
        })
        .catch(() => {})
    }

    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  // ── Housekeeping when the app is hidden or brought back ──────────
  useEffect(() => {
    // Leaving: finish any delete still waiting behind the Undo bar.
    const onHide = () => flushDelete(pendingDelete)
    // Coming back: redraw, in case the date changed while it slept.
    const onVisible = () => { if (!document.hidden) setWakeCount(n => n + 1) }
    window.addEventListener('pagehide', onHide)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.removeEventListener('pagehide', onHide)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])

  // ── Data load — only runs once you're logged in ──────────────────
  // (With Row Level Security on, the database rejects these queries
  // unless there's a valid login, so there's no point trying earlier.)
  useEffect(() => {
    if (!session) return
    async function load() {
      // Active rows exclude anything declined in triage (declined = true);
      // those are loaded separately below for the History tab.
      const { data: taskData } = await supabase.from('tasks').select('*').eq('done', false).eq('declined', false).order('created_at')
      const { data: doneData } = await supabase.from('tasks').select('*').eq('done', true).order('completed_at', { ascending: false })
      // Load active sessions (done = false) and completed sessions (done = true) separately
      const { data: sessionData } = await supabase.from('sessions').select('*').eq('done', false).eq('declined', false).order('created_at')
      const { data: doneSessionData } = await supabase.from('sessions').select('*').eq('done', true).order('completed_at', { ascending: false })

      // Lists: one active-rows query split by list_type, plus a separate
      // query for finished media (ideas/wishlist are never "done" — they're
      // deleted on check, so this only ever finds finished media rows).
      const { data: listData } = await supabase.from('lists').select('*').eq('done', false).eq('declined', false).order('created_at')
      const { data: doneMediaData } = await supabase.from('lists').select('*').eq('list_type', 'media').eq('done', true).order('completed_at', { ascending: false })
      const grouped = { ideas: [], wishlist: [], media: [] }
      ;(listData || []).forEach(item => {
        if (grouped[item.list_type]) grouped[item.list_type].push(item)
      })
      setListItems(grouped)
      setDoneMedia(doneMediaData || [])

      // Thinkers: reference-only list, sorted oldest first like other tabs.
      const { data: thinkerData } = await supabase.from('thinkers').select('*').order('created_at')
      setThinkers(thinkerData || [])

      // Gifts: flat list, oldest first, same ordering as the other tabs.
      const { data: giftData } = await supabase.from('gifts').select('*').order('created_at')
      setGifts(giftData || [])

      if (taskData && taskData.length === 0 && (!doneData || doneData.length === 0)) {
        const { data: seeded } = await supabase.from('tasks').insert(SEED_TASKS.map(t => newTaskRow(t.text, t.cat))).select()
        setTasks(seeded || [])
      } else {
        // ── Overnight rollover ──────────────────────────────────────
        // Tasks picked for today from another category need nothing:
        // their today_on date simply stops matching. The only tasks to
        // tidy are ones whose CATEGORY is "Today" (the AI sorter and Guy
        // both file things there). Each of those belongs to one day --
        // the day it was stamped, or the day it was created if it never
        // got a stamp. If that day is today it stays (and gets its
        // stamp); if it has passed, it moves to This Week.
        const today = localDateStr(new Date())
        const rows = taskData || []
        const dayOf = t => t.today_on || (t.created_at ? localDateStr(new Date(t.created_at)) : null)
        const stale = rows.filter(t => t.cat === 'Today' && dayOf(t) !== today).map(t => t.id)
        const fresh = rows.filter(t => t.cat === 'Today' && !t.today_on && dayOf(t) === today).map(t => t.id)
        if (stale.length) await supabase.from('tasks').update({ cat: 'This Week', today_on: null }).in('id', stale)
        if (fresh.length) await supabase.from('tasks').update({ today_on: today }).in('id', fresh)
        setTasks(rows.map(t =>
          stale.includes(t.id) ? { ...t, cat: 'This Week', today_on: null }
            : fresh.includes(t.id) ? { ...t, today_on: today }
              : t
        ))
      }

      setDoneTasks(doneData || [])

      if (sessionData && sessionData.length === 0 && (!doneSessionData || doneSessionData.length === 0)) {
        const { data: seededS } = await supabase.from('sessions').insert(SEED_SESSIONS.map(s => ({ text: s.text, done: false }))).select()
        setSessions(seededS || [])
      } else {
        setSessions(sessionData || [])
      }

      setDoneSessions(doneSessionData || [])

      // Declined items from all three triage tables, tagged with their kind
      // so Restore/delete know which table to write to.
      const { data: declinedTasks } = await supabase.from('tasks').select('*').eq('declined', true)
      const { data: declinedSessions } = await supabase.from('sessions').select('*').eq('declined', true)
      const { data: declinedLists } = await supabase.from('lists').select('*').eq('declined', true)
      setDeclinedItems([
        ...(declinedTasks || []).map(r => ({ ...r, _kind: 'task' })),
        ...(declinedSessions || []).map(r => ({ ...r, _kind: 'session' })),
        ...(declinedLists || []).map(r => ({ ...r, _kind: 'list' })),
      ])
      setLoading(false)
    }
    load()
  }, [session])

  // ── Auth: log in with email + password ───────────────────────────
  async function handleLogin(e) {
    e.preventDefault() // stop the form from reloading the page
    if (!loginEmail.trim() || !loginPassword) return
    setLoggingIn(true)
    setLoginError(null)
    const { error } = await supabase.auth.signInWithPassword({
      email: loginEmail.trim(),
      password: loginPassword,
    })
    if (error) {
      // Keep the message generic on purpose — never confirm to a
      // stranger whether an email address exists in the system.
      setLoginError('Wrong email or password — try again')
    }
    // On success, onAuthStateChange fires and setSession unlocks the app
    setLoggingIn(false)
  }

  // ── Auth: forgot password (6-digit code, not a link) ─────────────
  // A reset *link* would open in Gmail's browser or Safari, which on iOS
  // don't share storage with the home-screen app -- the login would land
  // in the wrong place. A code typed into the app itself avoids that.
  // Requires the Supabase "Reset Password" email template to include
  // {{ .Token }} (see docs/builds/2026-11-19-forgot-password.md).
  function goToResetStep(step, email = resetEmail) {
    setResetStep(step)
    setResetEmail(email)
    setLoginError(null)
    saveResetState(step, email)
  }

  function startReset() {
    setResetNote(null)
    setResetCode('')
    goToResetStep('email', loginEmail.trim())
  }

  function cancelReset() {
    setResetNote(null)
    setResetCode('')
    goToResetStep(null, '')
  }

  async function sendResetCode(e) {
    e.preventDefault()
    const email = resetEmail.trim()
    if (!email) return
    setResetBusy(true)
    setLoginError(null)
    const { error } = await supabase.auth.resetPasswordForEmail(email)
    setResetBusy(false)
    if (error) {
      setLoginError(error.status === 429
        ? 'Too many codes requested. Wait a bit and try again.'
        : 'Couldn’t send the code. Try again.')
      return
    }
    // Same wording whether or not the address has an account.
    setResetNote('If that email has an account, a code is on its way. It can take a minute, so check spam too.')
    setResetCode('')
    goToResetStep('code', email)
  }

  async function checkResetCode(e) {
    e.preventDefault()
    const token = resetCode.replace(/\s/g, '')
    if (!token) return
    setResetBusy(true)
    setLoginError(null)
    // Move to 'newpw' *before* verifying: a successful verify signs her
    // in, and the screen must stay on the reset form rather than opening
    // the app before the new password is set.
    saveResetState('newpw', resetEmail)
    const { error } = await supabase.auth.verifyOtp({
      email: resetEmail.trim(), token, type: 'recovery',
    })
    setResetBusy(false)
    if (error) {
      saveResetState('code', resetEmail)
      setLoginError('That code didn’t work. It may be mistyped or expired, so check it or send a new one.')
      return
    }
    setResetNote(null)
    goToResetStep('newpw')
  }

  async function saveNewPassword(e) {
    e.preventDefault()
    if (newPassword.length < 8) { setLoginError('Use at least 8 characters.'); return }
    if (newPassword !== newPassword2) { setLoginError('The two passwords don’t match.'); return }
    setResetBusy(true)
    setLoginError(null)
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    setResetBusy(false)
    if (error) {
      setLoginError(error.message || 'Couldn’t save the password. Try again.')
      return
    }
    // Done -- she's already signed in, so clearing the step opens the app.
    setNewPassword(''); setNewPassword2('')
    goToResetStep(null, '')
  }

  // ── Auth: sign out ────────────────────────────────────────────────
  async function handleSignOut() {
    await supabase.auth.signOut()
    // Clear local state so the next person to log in starts fresh
    setTasks([]); setSessions([]); setDoneTasks([]); setDoneSessions([])
    setListItems({ ideas: [], wishlist: [], media: [] }); setDoneMedia([])
    setThinkers([]); setGifts([]); setDeclinedItems([])
    setActiveTab('today')
    setLoading(true)
  }

  const showStatus = (msg, type) => {
    setStatus({ msg, type })
    setTimeout(() => setStatus(null), 3000)
  }

  // ── Toast (the bar with Undo on it) ─────────────────────────────
  // showToast('Done', undoFn) puts a message above the bottom bar for a
  // few seconds. If `undo` is given, the bar carries an Undo button that
  // runs it. Only one toast shows at a time; a new one replaces the old.
  function showToast(msg, undo) {
    clearTimeout(toastTimer.current)
    setToast({ msg, undo: undo || null })
    toastTimer.current = setTimeout(() => setToast(null), UNDO_MS)
  }

  function runUndo() {
    clearTimeout(toastTimer.current)
    const undo = toast && toast.undo
    setToast(null)
    if (undo) undo()
  }

  // ── Delete with a way back ──────────────────────────────────────
  // Deleting used to be instant and permanent. Now the row leaves the
  // screen straight away, but the database delete waits a few seconds
  // behind the Undo bar. Undo puts the row back and nothing was ever
  // deleted; otherwise the delete goes through when the bar disappears.
  //   label    - what the bar says ("Task deleted")
  //   hide     - take the row off the screen
  //   putBack  - put it back on the screen (Undo)
  //   commit   - actually delete it from the database
  // If the app is closed during those few seconds the delete never
  // happens and the row is still there next time -- it fails safe.
  function softDelete(label, hide, putBack, commit) {
    flushDelete(pendingDelete) // a second delete finishes the first one
    hide()
    const timer = setTimeout(() => { pendingDelete.current = null; commit() }, UNDO_MS)
    pendingDelete.current = { timer, commit }
    showToast(label, () => {
      clearTimeout(timer)
      pendingDelete.current = null
      putBack()
    })
  }

  // ── Editing a row's text ────────────────────────────────────────
  // `kind` is 'task', 'session', or 'list' -- picks which table/state to
  // update. ('list' covers Ideas/Wishlist/Media, all in the `lists` table.)
  // Each `data && data[0]` guard protects against a failed save (offline,
  // expired login): the edit just doesn't stick and you can retry.
  async function saveText(kind, id, text) {
    const clean = text.trim()
    if (!clean) return
    if (kind === 'session') {
      const { data } = await supabase.from('sessions').update({ text: clean }).eq('id', id).select()
      if (data && data[0]) setSessions(prev => prev.map(s => s.id === id ? data[0] : s))
    } else if (kind === 'list') {
      const { data } = await supabase.from('lists').update({ text: clean }).eq('id', id).select()
      if (data && data[0]) {
        setListItems(prev => ({ ...prev, [data[0].list_type]: prev[data[0].list_type].map(i => i.id === id ? data[0] : i) }))
      }
    } else {
      const { data } = await supabase.from('tasks').update({ text: clean }).eq('id', id).select()
      if (data && data[0]) setTasks(prev => prev.map(t => t.id === id ? data[0] : t))
    }
  }

  // ── The row sheet ───────────────────────────────────────────────
  // Tapping a row's text opens a sheet for that row: its text (editable)
  // and everything you can do to it. `sheet` remembers which row; the
  // row itself is looked up fresh from state on every render (see
  // `sheetItem` further down), so the sheet never shows stale data.
  function openSheet(kind, item) {
    setSheet({ kind, id: item.id, listType: item.list_type || null })
    setSheetText(item.text)
  }

  // Every button on the sheet goes through here: save the text first if
  // it was changed, close the sheet, then do the thing.
  async function sheetDo(action) {
    const current = sheet
    const item = sheetItem
    setSheet(null)
    if (current && item && sheetText.trim() && sheetText.trim() !== item.text) {
      await saveText(current.kind, current.id, sheetText)
    }
    if (action) await action()
  }

  // ── Checking things off ─────────────────────────────────────────
  // A finished task is stamped with the time and moves to History. It
  // also shows under "Done today" on the Today screen until midnight.
  async function completeTask(id) {
    const item = tasks.find(t => t.id === id)
    if (!item) return
    // HEB is groceries -- checking one off means it's bought, not worth
    // a History entry, so it's deleted instead of moved.
    if (item.cat === 'HEB') {
      softDelete(
        'Got it',
        () => setTasks(prev => prev.filter(t => t.id !== id)),
        () => setTasks(prev => [...prev, item].sort(byCreated)),
        async () => { await supabase.from('tasks').delete().eq('id', id) }
      )
      return
    }
    const { data } = await supabase.from('tasks').update({ done: true, completed_at: new Date().toISOString() }).eq('id', id).select()
    if (data && data[0]) {
      setTasks(prev => prev.filter(t => t.id !== id))
      setDoneTasks(prev => [data[0], ...prev])
      showToast('Done', () => uncompleteTask(id))
    }
  }

  // Un-checking: back to an open task, exactly where it was.
  async function uncompleteTask(id) {
    const { data } = await supabase.from('tasks').update({ done: false, completed_at: null }).eq('id', id).select()
    if (data && data[0]) {
      setDoneTasks(prev => prev.filter(t => t.id !== id))
      setTasks(prev => [...prev, data[0]].sort(byCreated))
    }
  }

  async function completeSession(id) {
    const { data } = await supabase.from('sessions').update({ done: true, completed_at: new Date().toISOString() }).eq('id', id).select()
    if (data && data[0]) {
      setSessions(prev => prev.filter(s => s.id !== id))
      setDoneSessions(prev => [data[0], ...prev])
      showToast('Session done', () => uncompleteSession(id))
    }
  }

  async function uncompleteSession(id) {
    const { data } = await supabase.from('sessions').update({ done: false, completed_at: null }).eq('id', id).select()
    if (data && data[0]) {
      setDoneSessions(prev => prev.filter(s => s.id !== id))
      setSessions(prev => [...prev, data[0]].sort(byCreated))
    }
  }

  // ── Delete (with Undo) ──────────────────────────────────────────
  function deleteTask(id, isSess) {
    if (isSess) {
      const row = sessions.find(s => s.id === id)
      if (!row) return
      softDelete(
        'Session deleted',
        () => setSessions(prev => prev.filter(s => s.id !== id)),
        () => setSessions(prev => [...prev, row].sort(byCreated)),
        async () => { await supabase.from('sessions').delete().eq('id', id) }
      )
    } else {
      const row = tasks.find(t => t.id === id)
      if (!row) return
      softDelete(
        'Task deleted',
        () => setTasks(prev => prev.filter(t => t.id !== id)),
        () => setTasks(prev => [...prev, row].sort(byCreated)),
        async () => { await supabase.from('tasks').delete().eq('id', id) }
      )
    }
  }

  // ── Today ───────────────────────────────────────────────────────
  // "Today" is a real day now, not a pile. A task is on today's list
  // when its `today_on` date is today's date. Picking a task for today
  // just writes the date -- its category stays put, so an Errands task
  // is still an Errands task. Tomorrow the date no longer matches and
  // the task is simply back where it lives, with nothing to tidy up.
  async function setTodayFlag(id, on) {
    const task = tasks.find(t => t.id === id)
    if (!task) return
    const fields = on
      ? { today_on: todayStr }
      // Taking it off today. A task whose category IS "Today" (the AI
      // sorter filed it there) has nowhere else to go, so it moves to
      // This Week.
      : { today_on: null, ...(task.cat === 'Today' ? { cat: 'This Week' } : {}) }
    const { data } = await supabase.from('tasks').update(fields).eq('id', id).select()
    if (data && data[0]) setTasks(prev => prev.map(t => t.id === id ? data[0] : t))
  }

  // Delete a single item from History (works for both tasks and sessions)
  async function deleteHistoryItem(id, isSess) {
    if (isSess) {
      await supabase.from('sessions').delete().eq('id', id)
      setDoneSessions(prev => prev.filter(s => s.id !== id))
    } else {
      await supabase.from('tasks').delete().eq('id', id)
      setDoneTasks(prev => prev.filter(t => t.id !== id))
    }
  }

  // Clear all history — deletes completed tasks AND completed sessions
  async function clearHistory() {
    // BUG FIX: this used to wipe everything on a single (mis)tap.
    // Now the browser asks for confirmation first.
    if (!window.confirm('Delete ALL completed tasks and sessions? This cannot be undone.')) return
    await supabase.from('tasks').delete().eq('done', true)
    await supabase.from('sessions').delete().eq('done', true)
    setDoneTasks([])
    setDoneSessions([])
  }

  async function addTask() {
    if (!newText.trim()) return
    const { data } = await supabase.from('tasks').insert(newTaskRow(newText.trim(), newCat)).select()
    if (data && data[0]) setTasks(prev => [...prev, data[0]])
    setNewText('')
    setShowAdd(false)
  }

  async function addSession() {
    if (!newSessionText.trim()) return
    const { data } = await supabase.from('sessions').insert({ text: newSessionText.trim(), done: false }).select()
    if (data && data[0]) setSessions(prev => [...prev, data[0]])
    setNewSessionText('')
    setShowAddSession(false)
  }

  // ── Lists (Ideas / Wishlist / Media) ─────────────────────────────
  // listType is one of 'ideas' | 'wishlist' | 'media' — it doubles as
  // both the `list_type` column value and the key in `listItems`.
  async function addListItem(listType) {
    if (!newListText.trim()) return
    const { data } = await supabase.from('lists').insert({ text: newListText.trim(), list_type: listType, done: false }).select()
    if (data && data[0]) setListItems(prev => ({ ...prev, [listType]: [...prev[listType], data[0]] }))
    setNewListText('')
    setShowAddList(false)
  }

  // Checking an item off means different things per list:
  // - Ideas/Wishlist: acted on or discarded -- deleted, no trail.
  // - Media: finished -- stamped with the time and moved to the
  //   Finished section of the same screen, not History.
  // Both can be undone from the bar that appears.
  async function toggleListItem(id, listType) {
    if (listType === 'media') {
      const { data } = await supabase.from('lists').update({ done: true, completed_at: new Date().toISOString() }).eq('id', id).select()
      if (data && data[0]) {
        setListItems(prev => ({ ...prev, media: prev.media.filter(m => m.id !== id) }))
        setDoneMedia(prev => [data[0], ...prev])
        showToast('Finished', async () => {
          const { data: back } = await supabase.from('lists').update({ done: false, completed_at: null }).eq('id', id).select()
          if (back && back[0]) {
            setDoneMedia(prev => prev.filter(m => m.id !== id))
            setListItems(prev => ({ ...prev, media: [...prev.media, back[0]].sort(byCreated) }))
          }
        })
      }
    } else {
      deleteListItem(id, listType, 'Checked off')
    }
  }

  // Remove an Ideas / Wishlist / Media row (with Undo).
  function deleteListItem(id, listType, label) {
    const row = listItems[listType].find(i => i.id === id)
    if (!row) return
    softDelete(
      label || 'Deleted',
      () => setListItems(prev => ({ ...prev, [listType]: prev[listType].filter(i => i.id !== id) })),
      () => setListItems(prev => ({ ...prev, [listType]: [...prev[listType], row].sort(byCreated) })),
      async () => { await supabase.from('lists').delete().eq('id', id) }
    )
  }

  // The x on a finished-media row
  async function deleteFinishedMedia(id) {
    await supabase.from('lists').delete().eq('id', id)
    setDoneMedia(prev => prev.filter(m => m.id !== id))
  }

  // ── Triage queue ─────────────────────────────────────────────────
  // Which table each kind of item lives in.
  const TRIAGE_TABLE = { task: 'tasks', session: 'sessions', list: 'lists' }

  // Swap an updated row into whichever tab state it belongs to, so the
  // tabs (and the queue, which is derived from them) stay in sync
  // without reloading.
  function replaceActiveRow(kind, row) {
    if (kind === 'task') setTasks(prev => prev.map(t => t.id === row.id ? row : t))
    else if (kind === 'session') setSessions(prev => prev.map(s => s.id === row.id ? row : s))
    else setListItems(prev => ({ ...prev, [row.list_type]: prev[row.list_type].map(i => i.id === row.id ? row : i) }))
  }

  // Take a row out of its tab entirely (used by Decline).
  function removeActiveRow(kind, row) {
    if (kind === 'task') setTasks(prev => prev.filter(t => t.id !== row.id))
    else if (kind === 'session') setSessions(prev => prev.filter(s => s.id !== row.id))
    else setListItems(prev => ({ ...prev, [row.list_type]: prev[row.list_type].filter(i => i.id !== row.id) }))
  }

  // Put a row back into its tab (used by Restore in History).
  function addActiveRow(kind, row) {
    if (kind === 'task') setTasks(prev => [...prev, row])
    else if (kind === 'session') setSessions(prev => [...prev, row])
    else if (row.list_type in listItems) setListItems(prev => ({ ...prev, [row.list_type]: [...prev[row.list_type], row] }))
  }

  // The three triage buttons. `decision` is 'accept' | 'decline' | 'snooze'.
  // - Accept:  keep it. Stamps last_triaged_at = now, which restarts its
  //            14-day clock — it only comes back if it sits another 14 days.
  // - Decline: not doing it. declined = true. Leaves the tabs and Guy's
  //            reads, shows in History, never counts as completed.
  // - Snooze:  ask again later. snoozed_until = 14 days from now.
  async function triageDecide(item, decision) {
    if (triageBusy) return
    setTriageBusy(true)
    const now = new Date()
    let fields
    if (decision === 'accept') fields = { last_triaged_at: now.toISOString() }
    else if (decision === 'decline') fields = { declined: true }
    else fields = { snoozed_until: new Date(now.getTime() + TRIAGE_DAYS * DAY_MS).toISOString() }

    const { data } = await supabase.from(TRIAGE_TABLE[item._kind]).update(fields).eq('id', item.id).select()
    // Same guard as everywhere else: if the save failed (offline, expired
    // login), leave the card where it is so Ana can try again.
    if (data && data[0]) {
      if (decision === 'decline') {
        removeActiveRow(item._kind, data[0])
        setDeclinedItems(prev => [{ ...data[0], _kind: item._kind }, ...prev])
      } else {
        replaceActiveRow(item._kind, data[0])
      }
    } else {
      showStatus('Could not save — try again', 'err')
    }
    setTriageBusy(false)
  }

  // Restore a declined item from History back into its tab. Also stamps
  // last_triaged_at so it doesn't bounce straight back into triage — Ana
  // has just looked at it, which counts as a decision to keep it.
  async function restoreDeclined(item) {
    const { data } = await supabase.from(TRIAGE_TABLE[item._kind])
      .update({ declined: false, last_triaged_at: new Date().toISOString() })
      .eq('id', item.id).select()
    if (data && data[0]) {
      setDeclinedItems(prev => prev.filter(d => !(d.id === item.id && d._kind === item._kind)))
      addActiveRow(item._kind, data[0])
    }
  }

  // The × on a declined row in History — permanent delete, like the
  // other History rows.
  async function deleteDeclined(item) {
    await supabase.from(TRIAGE_TABLE[item._kind]).delete().eq('id', item.id)
    setDeclinedItems(prev => prev.filter(d => !(d.id === item.id && d._kind === item._kind)))
  }

  // Open the triage view and remember the starting size for the counter.
  function openTriage() {
    setTriageStartCount(triageQueue.length)
    setActiveTab('triage')
    window.scrollTo(0, 0)
  }

  // ── Thinkers ─────────────────────────────────────────────────────
  // Opening the form with no argument resets it for a new thinker.
  // Passing a thinker pre-fills every field and switches Save to update
  // that row instead of inserting — five fields is too many for the
  // inline tap-to-edit pattern the other tabs use.
  function openThinkerForm(thinker) {
    if (thinker) {
      setEditingThinkerId(thinker.id)
      setThinkerForm({
        name: thinker.name || '',
        source: thinker.source || '',
        topic: thinker.topic || '',
        url: thinker.url || '',
        handle: thinker.handle || '',
      })
      setShowAddThinker(true)
    } else {
      setEditingThinkerId(null)
      setThinkerForm({ name: '', source: '', topic: '', url: '', handle: '' })
      setShowAddThinker(prev => !prev)
    }
    setTimeout(() => thinkerNameRef.current?.focus(), 50)
  }

  async function saveThinker() {
    if (!thinkerForm.name.trim()) return
    const payload = {
      name: thinkerForm.name.trim(),
      source: thinkerForm.source.trim() || null,
      topic: thinkerForm.topic.trim() || null,
      url: thinkerForm.url.trim() || null,
      handle: thinkerForm.handle.trim() || null,
    }
    if (editingThinkerId) {
      const { data } = await supabase.from('thinkers').update(payload).eq('id', editingThinkerId).select()
      if (data && data[0]) setThinkers(prev => prev.map(t => t.id === editingThinkerId ? data[0] : t))
    } else {
      const { data } = await supabase.from('thinkers').insert(payload).select()
      if (data && data[0]) setThinkers(prev => [...prev, data[0]])
    }
    setShowAddThinker(false)
    setEditingThinkerId(null)
    setThinkerForm({ name: '', source: '', topic: '', url: '', handle: '' })
  }

  function deleteThinker(id) {
    const row = thinkers.find(t => t.id === id)
    if (!row) return
    softDelete(
      'Thinker deleted',
      () => setThinkers(prev => prev.filter(t => t.id !== id)),
      () => setThinkers(prev => [...prev, row].sort(byCreated)),
      async () => { await supabase.from('thinkers').delete().eq('id', id) }
    )
  }

  // ── Gifts ────────────────────────────────────────────────────────
  // Same open/save/delete shape as Thinkers above. Both recipient and
  // item are required — a gift with no one to give it to isn't useful.
  function openGiftForm(gift) {
    // Any normal open/close of the form cancels a Wishlist → Gift move
    // that was in progress (nothing has been written yet, so nothing to undo).
    setMovingWishlistId(null)
    if (gift) {
      setEditingGiftId(gift.id)
      setGiftForm({
        recipient: gift.recipient || '',
        item: gift.item || '',
        store: gift.store || '',
        // Postgres numeric can come back as "30.00"; Number() first so the
        // input shows a clean "30" rather than trailing zeros.
        price: gift.price != null ? String(Number(gift.price)) : '',
        url: gift.url || '',
        occasion: gift.occasion || '',
        notes: gift.notes || '',
      })
      setShowAddGift(true)
    } else {
      setEditingGiftId(null)
      setGiftForm(EMPTY_GIFT_FORM)
      setShowAddGift(prev => !prev)
    }
    setTimeout(() => giftRecipientRef.current?.focus(), 50)
  }

  async function saveGift() {
    if (!giftForm.recipient.trim() || !giftForm.item.trim()) return
    // Strip $, commas and spaces first so "$30" and "1,200" both parse.
    // Anything still unparseable is stored as null rather than NaN.
    const parsedPrice = parseFloat(giftForm.price.replace(/[$,\s]/g, ''))
    const payload = {
      recipient: giftForm.recipient.trim(),
      item: giftForm.item.trim(),
      store: giftForm.store.trim() || null,
      price: Number.isFinite(parsedPrice) ? parsedPrice : null,
      url: giftForm.url.trim() || null,
      occasion: giftForm.occasion.trim() || null,
      notes: giftForm.notes.trim() || null,
    }
    if (editingGiftId) {
      const { data } = await supabase.from('gifts').update(payload).eq('id', editingGiftId).select()
      if (data && data[0]) setGifts(prev => prev.map(g => g.id === editingGiftId ? data[0] : g))
    } else {
      const { data } = await supabase.from('gifts').insert(payload).select()
      if (data && data[0]) {
        setGifts(prev => [...prev, data[0]])
        // Finishing a Wishlist → Gift move: only now that the gift is safely
        // saved do we remove the original Wishlist row. (Insert first, delete
        // second — if anything fails you get a duplicate, never a lost item.)
        if (movingWishlistId) {
          await supabase.from('lists').delete().eq('id', movingWishlistId)
          setListItems(prev => ({ ...prev, wishlist: prev.wishlist.filter(i => i.id !== movingWishlistId) }))
        }
      }
    }
    setShowAddGift(false)
    setEditingGiftId(null)
    setMovingWishlistId(null)
    setGiftForm(EMPTY_GIFT_FORM)
  }

  // ── Moving between Wishlist and Gifts ────────────────────────────
  // Wishlist → Gift: a gift needs a recipient, which a Wishlist item
  // doesn't have, so this opens the Gifts form pre-filled with the item
  // and waits for "For who?". The Wishlist row is only removed when the
  // gift is saved (see saveGift); cancelling leaves it where it was.
  function moveWishlistToGift(item) {
    setEditingGiftId(null)
    setGiftForm({ ...EMPTY_GIFT_FORM, item: item.text })
    setMovingWishlistId(item.id)
    setShowAddGift(true)
    setActiveTab('gifts')
    setTimeout(() => giftRecipientRef.current?.focus(), 50)
  }

  // Gift → Wishlist: "actually, I want this for me." Wishlist rows are
  // just text, so the store, price, link and notes are folded into that
  // text rather than thrown away. Recipient and occasion are dropped —
  // they described who it was for, which no longer applies.
  async function moveGiftToWishlist() {
    const gift = gifts.find(g => g.id === editingGiftId)
    if (!gift) return
    const priceLabel = gift.price != null ? '$' + Number(gift.price).toFixed(2).replace(/\.00$/, '') : null
    const details = [gift.store, priceLabel, gift.url, gift.notes].filter(Boolean).join(' · ')
    const text = details ? `${gift.item} — ${details}` : gift.item

    // Insert first, delete second, same safety rule as above.
    const { data } = await supabase.from('lists').insert({ text, list_type: 'wishlist', done: false }).select()
    if (!data || !data[0]) return
    setListItems(prev => ({ ...prev, wishlist: [...prev.wishlist, data[0]] }))
    await supabase.from('gifts').delete().eq('id', gift.id)
    setGifts(prev => prev.filter(g => g.id !== gift.id))
    setShowAddGift(false)
    setEditingGiftId(null)
    setGiftForm(EMPTY_GIFT_FORM)
  }

  // ── Promoting an idea to a task or session ───────────────────────
  // `target` is either a task category (one of CATS) or 'session'.
  // The new row starts with a fresh created_at — choosing to act on an
  // idea is a decision, so it shouldn't land straight in triage.
  // Insert first, delete second, same safety rule as the Gifts moves.
  async function promoteIdea(target) {
    const idea = promotingIdea
    setPromotingIdea(null)
    if (!idea) return
    if (target === 'session') {
      const { data } = await supabase.from('sessions').insert({ text: idea.text, done: false }).select()
      if (!data || !data[0]) return
      setSessions(prev => [...prev, data[0]])
    } else {
      const { data } = await supabase.from('tasks').insert(newTaskRow(idea.text, target)).select()
      if (!data || !data[0]) return
      setTasks(prev => [...prev, data[0]])
    }
    await supabase.from('lists').delete().eq('id', idea.id)
    setListItems(prev => ({ ...prev, ideas: prev.ideas.filter(i => i.id !== idea.id) }))
  }

  // Checking "bought" keeps the row, just dimmed — unlike Ideas and
  // Wishlist, which delete on check. The record of what you actually
  // gave someone is the whole point of this tab.
  async function toggleGiftBought(gift) {
    const { data } = await supabase.from('gifts').update({ bought: !gift.bought }).eq('id', gift.id).select()
    if (data && data[0]) setGifts(prev => prev.map(g => g.id === gift.id ? data[0] : g))
  }

  function deleteGift(id) {
    const row = gifts.find(g => g.id === id)
    if (!row) return
    softDelete(
      'Gift deleted',
      () => setGifts(prev => prev.filter(g => g.id !== id)),
      () => setGifts(prev => [...prev, row].sort(byCreated)),
      async () => { await supabase.from('gifts').delete().eq('id', id) }
    )
  }

  // ── Insert a sorted-items response into the right tables ─────────
  // Shared by the text dump (auto-insert, called directly from
  // processDump) and the photo review screen ("Add all", called after
  // Ana has edited/removed rows). `d` has the same six-array shape
  // /api/sort always returns: { tasks, sessions, ideas, wishlist, media, thinkers }.
  async function insertSortedItems(d) {
    let addedTasks = 0
    let addedSessions = 0
    let addedIdeas = 0
    let addedWishlist = 0
    let addedMedia = 0
    let addedThinkers = 0

    if (d.tasks && d.tasks.length > 0) {
      // newTaskRow stamps anything filed under "Today" with today's date.
      const toInsert = d.tasks.map(t => newTaskRow(t.text, CATS.includes(t.cat) ? t.cat : 'Today'))
      const { data } = await supabase.from('tasks').insert(toInsert).select()
      if (data) {
        setTasks(prev => [...prev, ...data])
        addedTasks = data.length
      }
    }

    if (d.sessions && d.sessions.length > 0) {
      const toInsert = d.sessions.map(s => ({ text: s.text, done: false }))
      const { data } = await supabase.from('sessions').insert(toInsert).select()
      if (data) {
        setSessions(prev => [...prev, ...data])
        addedSessions = data.length
      }
    }

    // Ideas, wishlist, and media all land in the `lists` table —
    // just tag each row with the right list_type on insert.
    for (const [listType, listData] of [['ideas', d.ideas], ['wishlist', d.wishlist], ['media', d.media]]) {
      if (listData && listData.length > 0) {
        const toInsert = listData.map(i => ({ text: i.text, list_type: listType, done: false }))
        const { data } = await supabase.from('lists').insert(toInsert).select()
        if (data) {
          setListItems(prev => ({ ...prev, [listType]: [...prev[listType], ...data] }))
          if (listType === 'ideas') addedIdeas = data.length
          if (listType === 'wishlist') addedWishlist = data.length
          if (listType === 'media') addedMedia = data.length
        }
      }
    }

    // Thinkers come back as structured objects (name/source/topic/handle/url)
    // rather than plain text — insert straight into the `thinkers` table.
    if (d.thinkers && d.thinkers.length > 0) {
      const toInsert = d.thinkers.map(t => ({
        name: t.name,
        source: t.source || null,
        topic: t.topic || null,
        handle: t.handle || null,
        url: t.url || null,
      }))
      const { data } = await supabase.from('thinkers').insert(toInsert).select()
      if (data) {
        setThinkers(prev => [...prev, ...data])
        addedThinkers = data.length
      }
    }

    const parts = []
    if (addedTasks > 0) parts.push(`${addedTasks} task${addedTasks !== 1 ? 's' : ''}`)
    if (addedSessions > 0) parts.push(`${addedSessions} session${addedSessions !== 1 ? 's' : ''}`)
    if (addedIdeas > 0) parts.push(`${addedIdeas} idea${addedIdeas !== 1 ? 's' : ''}`)
    if (addedWishlist > 0) parts.push(`${addedWishlist} wishlist item${addedWishlist !== 1 ? 's' : ''}`)
    if (addedMedia > 0) parts.push(`${addedMedia} media item${addedMedia !== 1 ? 's' : ''}`)
    if (addedThinkers > 0) parts.push(`${addedThinkers} thinker${addedThinkers !== 1 ? 's' : ''}`)
    if (parts.length > 0) {
      // Success: close the capture sheet and say what was added.
      setShowCapture(false)
      showToast(`Added ${parts.join(', ')}`)
    } else {
      showStatus('Nothing to add', 'err')
    }
  }

  // Closing the capture sheet also stops the microphone if it's on.
  function closeCapture() {
    if (isListening) recognitionRef.current?.stop()
    setShowCapture(false)
  }

  // ── Process brain dump — routes to tasks AND sessions ───────────
  // Text dumps keep auto-insert behavior: extract, then insert immediately.
  async function processDump() {
    if (!dumpText.trim()) return
    setIsProcessing(true)
    try {
      // Grab the current login token so the API can verify it's really you.
      // Without this header, /api/sort now rejects the request.
      const { data: { session: current } } = await supabase.auth.getSession()
      if (!current) throw new Error('Not logged in')

      const res = await fetch('/api/sort', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${current.access_token}`,
        },
        body: JSON.stringify({ text: dumpText })
      })
      // If the server said no (bad token, too much text, etc.), stop here
      if (!res.ok) throw new Error(`Sort failed: ${res.status}`)
      const d = await res.json()

      if (!d.tasks && !d.sessions && !d.ideas && !d.wishlist && !d.media && !d.thinkers) throw new Error('No items returned')

      setDumpText('')
      await insertSortedItems(d)
    } catch (e) {
      showStatus('Error — try again', 'err')
    }
    setIsProcessing(false)
  }

  // ── Photo capture — downscale, send, review before inserting ────
  // Draws the picked/captured photo to a canvas capped at ~1568px on the
  // long edge and re-exports as JPEG @ 0.8 quality. This keeps the upload
  // well under Vercel's body-size limit and normalizes iPhone HEIC photos
  // (which browsers can't send as-is to most APIs) to a JPEG the vision
  // model can read.
  function downscaleImage(file) {
    const MAX_EDGE = 1568
    return new Promise((resolve, reject) => {
      const img = new Image()
      const objectUrl = URL.createObjectURL(file)
      img.onload = () => {
        URL.revokeObjectURL(objectUrl)
        let { width, height } = img
        if (width > MAX_EDGE || height > MAX_EDGE) {
          if (width >= height) {
            height = Math.round(height * (MAX_EDGE / width))
            width = MAX_EDGE
          } else {
            width = Math.round(width * (MAX_EDGE / height))
            height = MAX_EDGE
          }
        }
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        canvas.getContext('2d').drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', 0.8))
      }
      img.onerror = () => { URL.revokeObjectURL(objectUrl); reject(new Error('Could not read that photo')) }
      img.src = objectUrl
    })
  }

  // Turns the six-array /api/sort response into a flat list of rows for
  // the review screen. Thinkers are structured objects — their "text" for
  // review/editing purposes is the person's name, with the rest of the
  // fields carried along unedited for insert.
  function buildReviewRows(d) {
    const rows = []
    ;(d.tasks || []).forEach(t => rows.push({ localId: crypto.randomUUID(), type: 'task', text: t.text, cat: CATS.includes(t.cat) ? t.cat : 'Today' }))
    ;(d.sessions || []).forEach(s => rows.push({ localId: crypto.randomUUID(), type: 'session', text: s.text }))
    ;(d.ideas || []).forEach(i => rows.push({ localId: crypto.randomUUID(), type: 'idea', text: i.text }))
    ;(d.wishlist || []).forEach(i => rows.push({ localId: crypto.randomUUID(), type: 'wishlist', text: i.text }))
    ;(d.media || []).forEach(i => rows.push({ localId: crypto.randomUUID(), type: 'media', text: i.text }))
    ;(d.thinkers || []).forEach(t => rows.push({ localId: crypto.randomUUID(), type: 'thinker', text: t.name, source: t.source, topic: t.topic, handle: t.handle, url: t.url }))
    return rows
  }

  // Inverse of buildReviewRows — regroups the (possibly edited/trimmed)
  // review rows back into the shape insertSortedItems expects.
  function groupReviewRows(rows) {
    const grouped = { tasks: [], sessions: [], ideas: [], wishlist: [], media: [], thinkers: [] }
    rows.forEach(r => {
      if (r.type === 'task') grouped.tasks.push({ text: r.text, cat: r.cat })
      else if (r.type === 'session') grouped.sessions.push({ text: r.text })
      else if (r.type === 'idea') grouped.ideas.push({ text: r.text })
      else if (r.type === 'wishlist') grouped.wishlist.push({ text: r.text })
      else if (r.type === 'media') grouped.media.push({ text: r.text })
      else if (r.type === 'thinker') grouped.thinkers.push({ name: r.text, source: r.source, topic: r.topic, handle: r.handle, url: r.url })
    })
    return grouped
  }

  // The small pill shown next to each review row — a task's category,
  // or a plain label for every other type.
  function reviewPillLabel(row) {
    if (row.type === 'task') return row.cat
    return row.type.charAt(0).toUpperCase() + row.type.slice(1)
  }

  // Fires when a photo is picked (camera or library). Downscales client-side,
  // sends it to /api/sort, and — unlike text — shows a review screen instead
  // of auto-inserting.
  async function handlePhotoSelect(e) {
    const file = e.target.files && e.target.files[0]
    e.target.value = '' // reset so picking the same file again still fires onChange
    if (!file) return
    setIsProcessing(true)
    try {
      const dataUrl = await downscaleImage(file)
      const base64 = dataUrl.split(',')[1]

      const { data: { session: current } } = await supabase.auth.getSession()
      if (!current) throw new Error('Not logged in')

      const res = await fetch('/api/sort', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${current.access_token}`,
        },
        body: JSON.stringify({ imageData: base64, mediaType: 'image/jpeg' })
      })
      if (!res.ok) throw new Error(`Sort failed: ${res.status}`)
      const d = await res.json()

      const rows = buildReviewRows(d)
      if (rows.length === 0) {
        showStatus('No legible items found in that photo', 'err')
      } else {
        setReviewItems(rows)
      }
    } catch (err) {
      showStatus('Error reading photo — try again', 'err')
    }
    setIsProcessing(false)
  }

  // "Add all" on the review screen — reuses the exact same insert logic
  // the text dump uses, then closes the review screen.
  async function confirmReviewedItems() {
    if (!reviewItems || reviewItems.length === 0) return
    setIsProcessing(true)
    await insertSortedItems(groupReviewRows(reviewItems))
    setReviewItems(null)
    setIsProcessing(false)
  }

  // ── Voice: toggle mic on/off ────────────────────────────────────
  function toggleMic() {
    if (!speechSupported) return
    if (isListening) {
      recognitionRef.current?.stop()
      return
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    const rec = new SR()
    rec.continuous = true
    rec.interimResults = true
    rec.lang = 'en-US'
    recognitionRef.current = rec
    baseTextRef.current = dumpText
    rec.onstart = () => setIsListening(true)
    rec.onresult = (e) => {
      let interim = ''
      let finalChunk = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) finalChunk += e.results[i][0].transcript
        else interim += e.results[i][0].transcript
      }
      if (finalChunk) baseTextRef.current = (baseTextRef.current + ' ' + finalChunk).trim()
      const combined = interim
        ? baseTextRef.current + (baseTextRef.current ? ' ' : '') + interim
        : baseTextRef.current
      setDumpText(combined)
    }
    rec.onend = () => setIsListening(false)
    rec.onerror = (e) => {
      setIsListening(false)
      if (e.error === 'not-allowed') showStatus('Mic access denied — check Safari settings', 'err')
      else if (e.error !== 'no-speech') showStatus('Voice error — try again', 'err')
    }
    rec.start()
  }

  // ── Desktop drag ────────────────────────────────────────────────
  function onHandleDragStart(e, id) {
    dragIdRef.current = id
    setDragId(id)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', String(id))
  }

  function onHandleDragEnd() {
    dragIdRef.current = null
    setDragId(null)
    setDragOverCat(null)
    clearInterval(scrollInterval.current)
  }

  function onDragOverSection(e, cat) {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setDragOverCat(cat)
  }

  function onDragLeaveSection(e, cat) {
    if (e.currentTarget.contains(e.relatedTarget)) return
    if (dragOverCat === cat) setDragOverCat(null)
  }

  async function onDropSection(e, cat) {
    e.preventDefault()
    const id = dragIdRef.current
    if (!id) return
    await moveTaskToCat(id, cat)
    dragIdRef.current = null
    setDragId(null)
    setDragOverCat(null)
  }

  function onDragOverPage(e) {
    const threshold = 80
    const speed = 8
    clearInterval(scrollInterval.current)
    if (e.clientY < threshold) {
      scrollInterval.current = setInterval(() => window.scrollBy(0, -speed), 16)
    } else if (e.clientY > window.innerHeight - threshold) {
      scrollInterval.current = setInterval(() => window.scrollBy(0, speed), 16)
    }
  }

  // ── Shared move logic ───────────────────────────────────────────
  async function moveTaskToCat(id, newCat) {
    // "Today" isn't a category to move into any more -- it's a day.
    if (newCat === 'Today') return setTodayFlag(id, true)
    const task = tasks.find(t => t.id === id)
    if (!task || task.cat === newCat) return
    const { data } = await supabase.from('tasks').update({ cat: newCat }).eq('id', id).select()
    if (data && data[0]) setTasks(prev => prev.map(t => t.id === id ? data[0] : t))
  }

  function formatDate(iso) {
    if (!iso) return ''
    const d = new Date(iso)
    return d.toLocaleDateString('en-US', { month:'short', day:'numeric' }) + ' at ' + d.toLocaleTimeString('en-US', { hour:'numeric', minute:'2-digit' })
  }


  // Merge completed tasks and sessions for History, sorted newest first
  // Each item gets an `_isSess` flag so we know which table to delete from
  const historyItems = [
    ...doneTasks.map(t => ({ ...t, _isSess: false })),
    ...doneSessions.map(s => ({ ...s, _isSess: true }))
  ].sort((a, b) => new Date(b.completed_at) - new Date(a.completed_at))

  // Declined items for History's "Declined" section, oldest first.
  const declinedSorted = [...declinedItems].sort((a, b) => new Date(a.created_at) - new Date(b.created_at))

  // ── The triage queue, worked out fresh on every render ───────────
  // Pulls open tasks, sessions and Ideas (the tab state already excludes
  // done and declined rows). Wishlist, Media, Gifts and Thinkers are
  // deliberately left out: they're reference lists that are meant to
  // sit for a long time, so "untouched for 2 weeks" says nothing about
  // them. HEB tasks are left out too: that's the grocery to-buy list,
  // which gets bought, not decided on. Of what's left, it keeps the ones that:
  //   • haven't been decided on for 14+ days — "decided" means the last
  //     Accept (last_triaged_at), or creation if never triaged, and
  //   • aren't currently snoozed (snoozed_until empty or in the past).
  // Merged into one list, oldest first.
  const triageCutoff = Date.now() - TRIAGE_DAYS * DAY_MS
  const triageQueue = [
    ...tasks.filter(t => t.cat !== 'HEB').map(t => ({ ...t, _kind: 'task' })),
    ...sessions.map(s => ({ ...s, _kind: 'session' })),
    ...listItems.ideas.map(i => ({ ...i, _kind: 'list' })),
  ]
    .filter(item => !item.done && !item.declined)
    .filter(item => new Date(item.last_triaged_at || item.created_at).getTime() < triageCutoff)
    .filter(item => !item.snoozed_until || new Date(item.snoozed_until).getTime() <= Date.now())
    .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
  const triageItem = triageQueue[0]

  // Days since an item was created, for the "sitting 37 days" line.
  const daysSitting = item => Math.floor((Date.now() - new Date(item.created_at).getTime()) / DAY_MS)

  // Pill text for an item's type: the task's category, "Session", or the
  // list it's on (Ideas / Wishlist / Media).
  const LIST_LABELS = { ideas: 'Ideas', wishlist: 'Wishlist', media: 'Media' }
  const kindLabel = item => item._kind === 'task' ? item.cat : item._kind === 'session' ? 'Session' : (LIST_LABELS[item.list_type] || item.list_type)

  // ── Header text ─────────────────────────────────────────────────
  // "Monday, November 16" -- the headline on the Today screen.
  const dateLine = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
  const season = seasonLine(new Date())

  // ── Today's list ────────────────────────────────────────────────
  // Open tasks picked for today, and what has been finished today
  // (tasks and sessions together, newest first).
  const todayTasks = tasks.filter(t => t.today_on === todayStr)
  const isToday = iso => !!iso && localDateStr(new Date(iso)) === todayStr
  const doneToday = [
    ...doneTasks.filter(t => isToday(t.completed_at)).map(t => ({ ...t, _isSess: false })),
    ...doneSessions.filter(s => isToday(s.completed_at)).map(s => ({ ...s, _isSess: true })),
  ].sort((a, b) => new Date(b.completed_at) - new Date(a.completed_at))
  // Everything that could still be picked for today, This Week first.
  const pickable = tasks.filter(t => t.today_on !== todayStr && t.cat !== 'HEB')
  const thisWeekCount = pickable.filter(t => t.cat === 'This Week').length

  // The row whose sheet is open, looked up fresh so it is never stale.
  // null when no sheet is open (or the row has just been removed).
  const sheetItem = !sheet ? null
    : sheet.kind === 'task' ? tasks.find(t => t.id === sheet.id)
    : sheet.kind === 'session' ? sessions.find(s => s.id === sheet.id)
    : (listItems[sheet.listType] || []).find(i => i.id === sheet.id)

  // Which screens live under "More", and the title each screen shows
  // in the short header.
  const MORE_SCREENS = ['ideas', 'wishlist', 'gifts', 'media', 'thinkers', 'history']
  const SCREEN_TITLES = {
    tasks: 'Tasks', sessions: 'Sessions', more: 'More', ideas: 'Ideas', wishlist: 'Wishlist',
    gifts: 'Gifts', media: 'Media', thinkers: 'Thinkers', history: 'History', triage: 'Review',
  }
  // Switching screens also closes any half-open add form, so it doesn't
  // reappear on a different list.
  function go(tab) {
    setShowAdd(false); setShowAddSession(false); setShowAddList(false)
    setShowAddThinker(false); setShowAddGift(false); setMovingWishlistId(null)
    setActiveTab(tab)
    window.scrollTo(0, 0)
  }

  // ── Row renderers ───────────────────────────────────────────────
  // Small functions that draw one row, so every screen's rows look and
  // behave the same. A row is: the check, the text, and sometimes a
  // quiet tag on the right. Tapping the text opens the row's sheet.

  // An open task. `opts.tag` is the text on the right (a category, or
  // "Today"); `opts.drag` adds the desktop drag handle.
  // A small "Video" pill that opens the item's saved link (e.g. the
  // TikTok it came from). Only http(s) links are shown.
  function renderRowLink(url) {
    if (!url || !/^https?:\/\//.test(url)) return null
    return (
      <a className="row-link" href={url} target="_blank" rel="noopener noreferrer" aria-label="Open the video">
        <Icon name="play" size={12} stroke={2} /> Video
      </a>
    )
  }

  function renderTaskRow(t, opts = {}) {
    return (
      <div key={t.id} className={`task${dragId === t.id ? ' dragging' : ''}`}>
        {opts.drag && !isTouch.current && (
          <span
            className="drag-handle"
            draggable
            title="Drag to another category"
            onDragStart={e => onHandleDragStart(e, t.id)}
            onDragEnd={onHandleDragEnd}
          >⠿</span>
        )}
        <button className="chk" aria-label={`Mark done: ${t.text}`} onClick={() => completeTask(t.id)}>
          <span className="ring" />
        </button>
        <button className="task-txt" onClick={() => openSheet('task', t)}>{t.text}</button>
        {renderRowLink(t.url)}
        {opts.tag && <span className={`row-tag${opts.tag === 'Today' ? ' today' : ''}`}>{opts.tag}</span>}
      </div>
    )
  }

  // An Ideas / Wishlist / Media row.
  function renderListRow(item, listType) {
    return (
      <div key={item.id} className="task">
        <button className="chk" aria-label={`Check off: ${item.text}`} onClick={() => toggleListItem(item.id, listType)}>
          <span className="ring" />
        </button>
        <button className="task-txt" onClick={() => openSheet('list', item)}>{item.text}</button>
        {renderRowLink(item.url)}
      </div>
    )
  }

  // The "+ Add ..." link and the small form it opens, shared by Ideas,
  // Wishlist and Media.
  function renderListAdd(listType, placeholder) {
    return (
      <>
        <button className="link-btn" onClick={() => { setShowAddList(!showAddList); setNewListText(''); setTimeout(() => listInputRef.current?.focus(), 50) }}>
          {showAddList ? 'Cancel' : <><Icon name="plus" size={18} stroke={2.2} /> Add item</>}
        </button>
        {showAddList && (
          <div className="add-form">
            <input
              ref={listInputRef}
              aria-label="New item"
              value={newListText}
              onChange={e => setNewListText(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addListItem(listType)}
              placeholder={placeholder}
            />
            <div className="add-row">
              <button className="save-btn" style={{width:'100%'}} onClick={() => addListItem(listType)}>Add</button>
            </div>
          </div>
        )}
      </>
    )
  }

  // Ideas and Wishlist: a plain list where checking an item off removes
  // it (no History, no "done"). Media has its own block further down
  // because it also keeps a Finished section.
  function renderCheckDeleteList(listType, emptyMsg) {
    const items = listItems[listType]
    return (
      <div className="narrow">
        {renderListAdd(listType, "What's on your mind?")}
        {items.length === 0 && <div className="empty">{emptyMsg}</div>}
        {items.map(item => renderListRow(item, listType))}
      </div>
    )
  }

  // ── Gate 1: still checking for a saved login ─────────────────────
  if (session === undefined) {
    return (
      <>
        <style>{STYLES}</style>
        <div className="login-wrap"><div className="loading">Loading…</div></div>
      </>
    )
  }

  // ── Gate 2a: forgot-password steps ───────────────────────────────
  // Checked before the session gate: entering the code signs Ana in,
  // but the app stays closed until the new password is saved.
  if (resetStep) {
    // If the sign-in from the code is gone (e.g. it expired), fall back
    // to the code step rather than showing a password form that can't save.
    const step = resetStep === 'newpw' && !session ? 'code' : resetStep
    return (
      <>
        <style>{STYLES}</style>
        <div className="login-wrap">
          {step === 'email' && (
            <form className="login-card" onSubmit={sendResetCode}>
              <div className="login-eyebrow">Forgot password</div>
              <div className="login-title">Sorter</div>
              <p className="login-help">Enter your email and we'll send you a code to type in here.</p>
              <input
                type="email"
                autoComplete="email"
                placeholder="Email"
                aria-label="Email"
                value={resetEmail}
                onChange={e => setResetEmail(e.target.value)}
              />
              <button className="login-btn" type="submit" disabled={resetBusy || !resetEmail.trim()}>
                {resetBusy ? 'Sending…' : 'Send code'}
              </button>
              {loginError && <div className="login-err">{loginError}</div>}
              <button type="button" className="login-link" onClick={cancelReset}>Back to sign in</button>
            </form>
          )}
          {step === 'code' && (
            <form className="login-card" onSubmit={checkResetCode}>
              <div className="login-eyebrow">Check your email</div>
              <div className="login-title">Sorter</div>
              <p className="login-help">{resetNote || 'Enter the code we emailed you.'}</p>
              <p className="login-help login-help-email">{resetEmail}</p>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="Code"
                aria-label="Code from the email"
                maxLength={10}
                value={resetCode}
                onChange={e => setResetCode(e.target.value)}
              />
              <button className="login-btn" type="submit" disabled={resetBusy || !resetCode.trim()}>
                {resetBusy ? 'Checking…' : 'Continue'}
              </button>
              {loginError && <div className="login-err">{loginError}</div>}
              <button type="button" className="login-link" onClick={() => goToResetStep('email')}>Send a new code</button>
              <button type="button" className="login-link" onClick={cancelReset}>Back to sign in</button>
            </form>
          )}
          {step === 'newpw' && (
            <form className="login-card" onSubmit={saveNewPassword}>
              <div className="login-eyebrow">Almost done</div>
              <div className="login-title">New password</div>
              {/* Hidden username so iOS saves the new password to Keychain under the right email */}
              <input type="email" autoComplete="username" value={resetEmail} readOnly hidden />
              <input
                type="password"
                autoComplete="new-password"
                placeholder="New password"
                aria-label="New password"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
              />
              <input
                type="password"
                autoComplete="new-password"
                placeholder="Type it again"
                aria-label="Type the new password again"
                value={newPassword2}
                onChange={e => setNewPassword2(e.target.value)}
              />
              <button className="login-btn" type="submit" disabled={resetBusy || !newPassword || !newPassword2}>
                {resetBusy ? 'Saving…' : 'Save and open Sorter'}
              </button>
              {loginError && <div className="login-err">{loginError}</div>}
            </form>
          )}
        </div>
      </>
    )
  }

  // ── Gate 2: not logged in → show the login screen ────────────────
  if (!session) {
    return (
      <>
        <style>{STYLES}</style>
        <div className="login-wrap">
          {/* A real <form> so iPhone keyboards show "Go" and Enter submits */}
          <form className="login-card" onSubmit={handleLogin}>
            <div className="login-eyebrow">Welcome back</div>
            <div className="login-title">Sorter</div>
            <input
              type="email"
              autoComplete="email"
              placeholder="Email"
              aria-label="Email"
              value={loginEmail}
              onChange={e => setLoginEmail(e.target.value)}
            />
            <input
              type="password"
              autoComplete="current-password"
              placeholder="Password"
              aria-label="Password"
              value={loginPassword}
              onChange={e => setLoginPassword(e.target.value)}
            />
            <button className="login-btn" type="submit" disabled={loggingIn || !loginEmail.trim() || !loginPassword}>
              {loggingIn ? 'Signing in…' : 'Sign in'}
            </button>
            {loginError && <div className="login-err">{loginError}</div>}
            <button type="button" className="login-link" onClick={startReset}>Forgot password?</button>
          </form>
        </div>
      </>
    )
  }

  // Rows for the More screen: [screen, label, how many are in it].
  const moreRows = [
    ['ideas', 'Ideas', listItems.ideas.length],
    ['wishlist', 'Wishlist', listItems.wishlist.length],
    ['gifts', 'Gifts', gifts.filter(g => !g.bought).length],
    ['media', 'Media', listItems.media.length],
    ['thinkers', 'Thinkers', thinkers.length],
    ['history', 'History', historyItems.length],
  ]
  const underMore = activeTab === 'more' || MORE_SCREENS.includes(activeTab)
  // Category sections on the Tasks screen. "Today" is not a section any
  // more -- today's list is its own screen -- but a task still filed
  // under the Today category from an earlier day gets a section here so
  // it can never go missing.
  const strayToday = tasks.filter(t => t.cat === 'Today' && t.today_on !== todayStr)
  const taskSections = CATS.filter(c => c !== 'Today')
  // The order tasks are offered in the "Pick for today" sheet.
  const pickOrder = ['This Week', ...CATS.filter(c => c !== 'This Week' && c !== 'HEB')]

  // ── Logged in → the full app ─────────────────────────────────────
  return (
    <>
      <style>{STYLES}</style>
      <div className="app" onDragOver={onDragOverPage}>

        {/* ── Header: tall with the photograph on Today, short elsewhere ── */}
        {activeTab === 'today' ? (
          <header className={`header hero${SEASON === 'christmas' ? ' festive' : ''}`}>
            {SEASON === 'christmas' && <StringLights />}
            {photoCredit && (
              <div className="photo-credit">
                Photo by{' '}
                <a href={photoCredit.url} target="_blank" rel="noopener noreferrer">{photoCredit.name}</a>
                {' '}on{' '}
                <a href="https://www.pexels.com" target="_blank" rel="noopener noreferrer">Pexels</a>
              </div>
            )}
            {season && <div className="season-line">{season}</div>}
            <h1 className="date-line">{dateLine}</h1>
            {/* Authors who didn't write in English carry an `original`:
                that's what's quoted, with the English on the line below.
                Tap the quote for another one (and another photograph).
                role and onKeyDown make it work from a keyboard too. */}
            <div
              className="quote"
              onClick={rerollQuote}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); rerollQuote() } }}
              role="button"
              tabIndex={0}
              aria-label="New quote and photograph"
              title="Tap for another quote and picture"
            >
              “{quote.original || quote.text}”
              {quote.original && <span className="quote-translation">{quote.text}</span>}
              {' '}<span className="quote-author">— {quote.author}</span>
            </div>
          </header>
        ) : (
          <header className="header compact">
            {(MORE_SCREENS.includes(activeTab) || activeTab === 'triage') && (
              <button className="back-link" onClick={() => go(activeTab === 'triage' ? 'today' : 'more')}>
                <Icon name="back" size={16} stroke={2.2} /> {activeTab === 'triage' ? 'Today' : 'More'}
              </button>
            )}
            <h1 className="screen-title">{SCREEN_TITLES[activeTab]}</h1>
          </header>
        )}

        {/* ── Navigation: bottom bar on a phone, strip under the header
            on a wide screen. The + in the middle opens capture. ── */}
        <nav className="nav" aria-label="Main">
          <button className={`nav-btn${activeTab === 'today' ? ' active' : ''}`} onClick={() => go('today')}>
            <Icon name="sun" /><span>Today</span>
          </button>
          <button className={`nav-btn${activeTab === 'tasks' ? ' active' : ''}`} onClick={() => go('tasks')}>
            <Icon name="list" /><span>Tasks</span>
          </button>
          <div className="nav-plus-wrap">
            <button className="nav-plus" aria-label="Capture: speak, type or snap a list" onClick={() => setShowCapture(true)}>
              <Icon name="plus" size={26} stroke={2.2} />
            </button>
          </div>
          <button className={`nav-btn${activeTab === 'sessions' ? ' active' : ''}`} onClick={() => go('sessions')}>
            <Icon name="hourglass" /><span>Sessions</span>
          </button>
          <button className={`nav-btn${underMore ? ' active' : ''}`} onClick={() => go('more')}>
            <Icon name="more" stroke={2.4} /><span>More</span>
          </button>
        </nav>

        <main className="body">
          {loading && <div className="loading">Loading your tasks…</div>}

          {/* ── Today ───────────────────────────────────────────────
              A short list you choose each day. Finished things stay
              visible underneath until midnight. */}
          {!loading && activeTab === 'today' && (
            <div className="today-layout">
            {/* Weather: a slim column beside the list on a wide screen,
                a one-line row above it on a phone (see WeatherCard.js). */}
            <WeatherCard />
            <div className="narrow">
              <div className="sec-head">
                <h2 className="sec-title">Today</h2>
                {todayTasks.length + doneToday.length > 0 && (
                  <span className="sec-count">{doneToday.length} of {todayTasks.length + doneToday.length} done</span>
                )}
              </div>
              {todayTasks.length === 0 && (
                <div className="empty">
                  {doneToday.length > 0
                    ? 'Everything you picked is done.'
                    : 'Nothing picked yet. Choose a few things that would make today a good day.'}
                </div>
              )}
              {todayTasks.map(t => renderTaskRow(t, { tag: t.cat === 'Today' ? null : t.cat }))}
              {pickable.length > 0 && (
                <button className="link-btn" onClick={() => setShowPick(true)}>
                  <Icon name="plus" size={18} stroke={2.2} /> Pick from This Week{thisWeekCount > 0 ? ` (${thisWeekCount})` : ''}
                </button>
              )}

              {doneToday.length > 0 && (
                <>
                  <h3 className="sec-label">Done today</h3>
                  {doneToday.map(item => (
                    <div key={`${item._isSess ? 's' : 't'}-${item.id}`} className="task">
                      {/* Tapping the filled check un-does it */}
                      <button
                        className="chk"
                        aria-label={`Not done after all: ${item.text}`}
                        onClick={() => item._isSess ? uncompleteSession(item.id) : uncompleteTask(item.id)}
                      >
                        <span className="ring on"><Icon name="check" size={14} stroke={3.2} /></span>
                      </button>
                      <span className="task-txt done">{item.text}</span>
                      <span className="row-tag">
                        {new Date(item.completed_at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                      </span>
                    </div>
                  ))}
                </>
              )}

              {/* Things that have sat 14+ days. This used to take over the
                  whole app on open; now it waits here until you want it. */}
              {triageQueue.length > 0 && (
                <button className="nudge" onClick={openTriage}>
                  <span>
                    <span className="nudge-title">
                      {triageQueue.length} {triageQueue.length === 1 ? 'thing has' : 'things have'} sat two weeks or more
                    </span>
                    <span className="nudge-desc">Keep, snooze or let go, one at a time</span>
                  </span>
                  <span className="nudge-chev"><Icon name="chevron" size={20} stroke={2} /></span>
                </button>
              )}
            </div>
            </div>
          )}

          {/* ── Tasks: everything, by category ── */}
          {!loading && activeTab === 'tasks' && (
            <>
              <button className="link-btn" onClick={() => { setShowAdd(!showAdd); setTimeout(() => inputRef.current?.focus(), 50) }}>
                {showAdd ? 'Cancel' : <><Icon name="plus" size={18} stroke={2.2} /> Add task</>}
              </button>
              {showAdd && (
                <div className="add-form narrow">
                  <input ref={inputRef} aria-label="New task" value={newText} onChange={e => setNewText(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && addTask()} placeholder="What needs doing?" />
                  <div className="add-row">
                    <select aria-label="Category" value={newCat} onChange={e => setNewCat(e.target.value)}>
                      {CATS.map(c => <option key={c}>{c}</option>)}
                    </select>
                    <button className="save-btn" onClick={addTask}>Add</button>
                  </div>
                </div>
              )}

              <div className="tasks-grid">
                {strayToday.length > 0 && (
                  <div className="cat-section">
                    <div className="cat-hdr" style={{cursor:'default'}}>
                      <span className="cat-name">Today, from an earlier day</span>
                      <span className="cat-count">{strayToday.length}</span>
                      <span className="cat-line" />
                    </div>
                    {strayToday.map(t => renderTaskRow(t))}
                  </div>
                )}
                {taskSections.map(cat => {
                  const items = tasks.filter(t => t.cat === cat)
                  // Empty categories are hidden, except while dragging --
                  // then they all appear so there's somewhere to drop.
                  if (!items.length && !dragId) return null
                  const isCol = collapsed[cat]
                  const isOver = dragOverCat === cat
                  return (
                    <div
                      key={cat}
                      className={`cat-section${isOver ? ' drag-over' : ''}`}
                      onDragOver={e => onDragOverSection(e, cat)}
                      onDragLeave={e => onDragLeaveSection(e, cat)}
                      onDrop={e => onDropSection(e, cat)}
                    >
                      <button
                        className="cat-hdr"
                        aria-expanded={!isCol}
                        style={{pointerEvents: dragId ? 'none' : 'auto'}}
                        onClick={() => !dragId && setCollapsed(p => ({...p, [cat]: !p[cat]}))}
                      >
                        <span className="cat-name">{cat}</span>
                        <span className="cat-count">{items.length}</span>
                        <span className="cat-line" />
                        <span className={`cat-chev${isCol ? '' : ' open'}`}><Icon name="chevron" size={16} stroke={2} /></span>
                      </button>
                      {!isCol && items.map(t => renderTaskRow(t, { drag: true, tag: t.today_on === todayStr ? 'Today' : null }))}
                    </div>
                  )
                })}
              </div>
              {tasks.length === 0 && <div className="empty">Nothing open. Tap + to add something.</div>}
            </>
          )}

          {/* ── Sessions ── */}
          {!loading && activeTab === 'sessions' && (
            <div className="narrow">
              <div className="session-note">These aren't just checkboxes — they're focused working sessions. Block real time for each one.</div>
              <button className="link-btn" onClick={() => { setShowAddSession(!showAddSession); setTimeout(() => sessionInputRef.current?.focus(), 50) }}>
                {showAddSession ? 'Cancel' : <><Icon name="plus" size={18} stroke={2.2} /> Add session</>}
              </button>
              {showAddSession && (
                <div className="add-form">
                  <input
                    ref={sessionInputRef}
                    aria-label="New session"
                    value={newSessionText}
                    onChange={e => setNewSessionText(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && addSession()}
                    placeholder="Name this session..."
                  />
                  <div className="add-row">
                    <button className="save-btn" style={{width:'100%'}} onClick={addSession}>Add</button>
                  </div>
                </div>
              )}
              {sessions.length === 0 && <div className="empty">No sessions yet</div>}
              {sessions.map(s => (
                <div key={s.id} className="task">
                  <button className="chk" aria-label={`Mark done: ${s.text}`} onClick={() => completeSession(s.id)}>
                    <span className="ring" />
                  </button>
                  <button className="task-txt" onClick={() => openSheet('session', s)}>{s.text}</button>
                </div>
              ))}
            </div>
          )}

          {/* ── More: the shelves ── */}
          {!loading && activeTab === 'more' && (
            <div className="narrow">
              {moreRows.map(([key, label, count]) => (
                <button key={key} className="more-item" onClick={() => go(key)}>
                  <span>{label}</span>
                  <span className="more-count">{count}</span>
                  <span className="more-chev"><Icon name="chevron" size={18} stroke={2} /></span>
                </button>
              ))}
              <button className="signout-btn" onClick={handleSignOut}>Sign out</button>
            </div>
          )}

          {!loading && activeTab === 'ideas' && renderCheckDeleteList('ideas', 'No ideas yet — jot down something to consider')}

          {!loading && activeTab === 'wishlist' && renderCheckDeleteList('wishlist', 'No wishlist items yet')}

          {!loading && activeTab === 'media' && (
            <div className="narrow">
              {renderListAdd('media', 'Movie, show, book, podcast...')}
              {listItems.media.length === 0 && doneMedia.length === 0 && <div className="empty">No media yet</div>}
              {listItems.media.map(item => renderListRow(item, 'media'))}

              {/* Finished media -- a collapsible section on this screen.
                  Not History: "Clear all history" never touches it. */}
              {doneMedia.length > 0 && (
                <div className="cat-section" style={{marginTop: 22}}>
                  <button
                    className="cat-hdr"
                    aria-expanded={!collapsed.mediaFinished}
                    onClick={() => setCollapsed(p => ({...p, mediaFinished: !p.mediaFinished}))}
                  >
                    <span className="cat-name">Finished</span>
                    <span className="cat-count">{doneMedia.length}</span>
                    <span className="cat-line" />
                    <span className={`cat-chev${collapsed.mediaFinished ? '' : ' open'}`}><Icon name="chevron" size={16} stroke={2} /></span>
                  </button>
                  {!collapsed.mediaFinished && doneMedia.map(item => (
                    <div key={item.id} className="history-item">
                      <div className="history-content">
                        <div className="history-text">{item.text}</div>
                        <div className="history-meta">
                          <span className="history-date">{formatDate(item.completed_at)}</span>
                        </div>
                      </div>
                      <button className="del" aria-label={`Delete: ${item.text}`} onClick={() => deleteFinishedMedia(item.id)}>×</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── Thinkers ── tap a row to edit it (Delete is in the form) */}
          {!loading && activeTab === 'thinkers' && (
            <div className="narrow">
              <button className="link-btn" onClick={() => openThinkerForm()}>
                {showAddThinker ? 'Cancel' : <><Icon name="plus" size={18} stroke={2.2} /> Add thinker</>}
              </button>
              {showAddThinker && (
                <div className="add-form">
                  <input
                    ref={thinkerNameRef}
                    aria-label="Name"
                    value={thinkerForm.name}
                    onChange={e => setThinkerForm(f => ({ ...f, name: e.target.value }))}
                    placeholder="Name"
                  />
                  <input
                    aria-label="Source"
                    value={thinkerForm.source}
                    onChange={e => setThinkerForm(f => ({ ...f, source: e.target.value }))}
                    placeholder="Source (e.g. TikTok)"
                  />
                  <input
                    aria-label="Topic"
                    value={thinkerForm.topic}
                    onChange={e => setThinkerForm(f => ({ ...f, topic: e.target.value }))}
                    placeholder="Topic"
                  />
                  <input
                    aria-label="URL"
                    value={thinkerForm.url}
                    onChange={e => setThinkerForm(f => ({ ...f, url: e.target.value }))}
                    placeholder="URL"
                  />
                  <input
                    aria-label="Handle"
                    value={thinkerForm.handle}
                    onChange={e => setThinkerForm(f => ({ ...f, handle: e.target.value }))}
                    placeholder="Handle (e.g. @kylascanlon)"
                  />
                  <div className="add-row">
                    <button className="save-btn" style={{width:'100%'}} disabled={!thinkerForm.name.trim()} onClick={saveThinker}>
                      {editingThinkerId ? 'Save' : 'Add'}
                    </button>
                  </div>
                  {editingThinkerId && (
                    <button className="danger-btn" onClick={() => { const id = editingThinkerId; setShowAddThinker(false); setEditingThinkerId(null); deleteThinker(id) }}>
                      Delete
                    </button>
                  )}
                </div>
              )}
              {thinkers.length === 0 && <div className="empty">No thinkers yet — add someone worth following</div>}
              {thinkers.map(t => {
                const metaLine = [t.source, t.topic].filter(Boolean).join(' · ')
                const hasSafeUrl = t.url && /^https?:\/\//.test(t.url)
                return (
                  <div key={t.id} className="task">
                    <div className="thinker-info" onClick={() => openThinkerForm(t)}>
                      <div className="thinker-name">{t.name}</div>
                      {metaLine && <div className="thinker-meta">{metaLine}</div>}
                      {t.handle && <div className="thinker-meta">{t.handle}</div>}
                      {hasSafeUrl && (
                        <a
                          className="thinker-link"
                          href={t.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={e => e.stopPropagation()}
                        >
                          {t.url}
                        </a>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* ── Gifts ── the check means "bought"; tap a row to edit it */}
          {!loading && activeTab === 'gifts' && (
            <div className="narrow">
              <button className="link-btn" onClick={() => openGiftForm()}>
                {showAddGift ? 'Cancel' : <><Icon name="plus" size={18} stroke={2.2} /> Add gift</>}
              </button>
              {showAddGift && (
                <div className="add-form">
                  {movingWishlistId && (
                    <div className="move-note">Moving from your Wishlist. Add who it's for, then Add.</div>
                  )}
                  <input
                    ref={giftRecipientRef}
                    aria-label="For who"
                    value={giftForm.recipient}
                    onChange={e => setGiftForm(f => ({ ...f, recipient: e.target.value }))}
                    placeholder="For who? (e.g. Sam)"
                  />
                  <input
                    aria-label="Gift idea"
                    value={giftForm.item}
                    onChange={e => setGiftForm(f => ({ ...f, item: e.target.value }))}
                    placeholder="Gift idea (e.g. jean jacket)"
                  />
                  <input
                    aria-label="Store"
                    value={giftForm.store}
                    onChange={e => setGiftForm(f => ({ ...f, store: e.target.value }))}
                    placeholder="Store (e.g. Old Navy)"
                  />
                  <input
                    aria-label="Price"
                    value={giftForm.price}
                    inputMode="decimal"
                    onChange={e => setGiftForm(f => ({ ...f, price: e.target.value }))}
                    placeholder="Price (e.g. 30)"
                  />
                  <input
                    aria-label="Link"
                    value={giftForm.url}
                    onChange={e => setGiftForm(f => ({ ...f, url: e.target.value }))}
                    placeholder="Link"
                  />
                  <input
                    aria-label="Occasion"
                    value={giftForm.occasion}
                    onChange={e => setGiftForm(f => ({ ...f, occasion: e.target.value }))}
                    placeholder="Occasion (e.g. Christmas)"
                  />
                  <input
                    aria-label="Notes"
                    value={giftForm.notes}
                    onChange={e => setGiftForm(f => ({ ...f, notes: e.target.value }))}
                    placeholder="Notes"
                  />
                  <div className="add-row">
                    <button
                      className="save-btn"
                      style={{width:'100%'}}
                      disabled={!giftForm.recipient.trim() || !giftForm.item.trim()}
                      onClick={saveGift}
                    >
                      {editingGiftId ? 'Save' : 'Add'}
                    </button>
                  </div>
                  {/* Only when editing an existing gift */}
                  {editingGiftId && (
                    <>
                      <button className="picker-cancel" onClick={moveGiftToWishlist}>Move to my Wishlist</button>
                      <button className="danger-btn" onClick={() => { const id = editingGiftId; setShowAddGift(false); setEditingGiftId(null); setGiftForm(EMPTY_GIFT_FORM); deleteGift(id) }}>
                        Delete
                      </button>
                    </>
                  )}
                </div>
              )}
              {gifts.length === 0 && <div className="empty">No gift ideas yet — add one for someone</div>}
              {gifts.map(g => {
                // "$30" not "$30.00", but "$30.50" keeps its cents.
                const priceLabel = g.price != null ? '$' + Number(g.price).toFixed(2).replace(/\.00$/, '') : null
                const metaLine = [g.store, priceLabel, g.occasion].filter(Boolean).join(' · ')
                // Same guard as Thinkers: only ever link http(s) URLs.
                const hasSafeUrl = g.url && /^https?:\/\//.test(g.url)
                return (
                  <div key={g.id} className={`task${g.bought ? ' bought' : ''}`}>
                    <button className="chk" aria-label={`${g.bought ? 'Not bought' : 'Bought'}: ${g.item}`} onClick={() => toggleGiftBought(g)}>
                      <span className={`ring${g.bought ? ' on' : ''}`}>{g.bought && <Icon name="check" size={14} stroke={3.2} />}</span>
                    </button>
                    <div className="gift-info" onClick={() => openGiftForm(g)}>
                      <div className="gift-recipient">{g.recipient}</div>
                      <div className={`gift-item${g.bought ? ' bought' : ''}`}>{g.item}</div>
                      {metaLine && <div className="gift-meta">{metaLine}</div>}
                      {g.notes && <div className="gift-meta">{g.notes}</div>}
                      {hasSafeUrl && (
                        <a
                          className="gift-link"
                          href={g.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={e => e.stopPropagation()}
                        >
                          {g.url}
                        </a>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* ── History ── */}
          {!loading && activeTab === 'history' && (
            <div className="narrow">
              {historyItems.length === 0 && declinedSorted.length === 0 && <div className="empty">Nothing finished yet.</div>}
              {historyItems.map(item => (
                <div key={`${item._isSess ? 's' : 't'}-${item.id}`} className="history-item">
                  <div className="history-content">
                    <div className="history-text">{item.text}</div>
                    <div className="history-meta">
                      {/* Sessions get an outlined "Session" pill; tasks get their category */}
                      {item._isSess
                        ? <span className="history-session">Session</span>
                        : <span className="history-cat">{item.cat}</span>
                      }
                      <span className="history-date">{formatDate(item.completed_at)}</span>
                    </div>
                  </div>
                  <button className="del" aria-label={`Delete from history: ${item.text}`} onClick={() => deleteHistoryItem(item.id, item._isSess)}>×</button>
                </div>
              ))}

              {/* Declined in triage. Kept apart from the completed list --
                  they were never done, so they don't count toward it, and
                  "Clear all history" leaves them alone. Restore puts one
                  back where it was. */}
              {declinedSorted.length > 0 && (
                <>
                  <div className="history-section">Let go · {declinedSorted.length}</div>
                  {declinedSorted.map(item => (
                    <div key={`d-${item._kind}-${item.id}`} className="history-item">
                      <div className="history-content">
                        <div className="history-text">{item.text}</div>
                        <div className="history-meta">
                          <span className="history-declined">Let go</span>
                          <span className="history-cat">{kindLabel(item)}</span>
                        </div>
                      </div>
                      <button className="restore-btn" onClick={() => restoreDeclined(item)}>Restore</button>
                      <button className="del" aria-label={`Delete for good: ${item.text}`} onClick={() => deleteDeclined(item)}>×</button>
                    </div>
                  ))}
                </>
              )}

              {/* At the bottom on purpose: it wipes everything above. It
                  asks before doing anything. */}
              {historyItems.length > 0 && (
                <button className="danger-btn" style={{marginTop: 26}} onClick={clearHistory}>Clear all history</button>
              )}
            </div>
          )}

          {/* ── Review (triage): one stale item at a time ─────────────
              Reached from the card on the Today screen. */}
          {!loading && activeTab === 'triage' && (
            <div className="narrow">
              <div className="triage-top">
                {triageItem && (
                  <span className="triage-count">
                    {/* Position counts up as the queue shrinks; Math.max
                        covers items that became stale while triaging. */}
                    {Math.max(1, triageStartCount - triageQueue.length + 1)} of {Math.max(triageStartCount, triageQueue.length)}
                  </span>
                )}
              </div>
              {!triageItem && (
                <>
                  <div className="empty">All caught up. Nothing has been sitting two weeks or more.</div>
                  <button className="dump-btn" onClick={() => go('today')}>Back to Today</button>
                </>
              )}
              {triageItem && (
                <>
                  <div className="triage-intro">
                    These have been sitting for two weeks or more. Decide what to do with each one.
                  </div>
                  <div className="triage-card">
                    <div className="triage-text">{triageItem.text}</div>
                    <div className="triage-meta">
                      {triageItem._kind === 'session'
                        ? <span className="history-session">Session</span>
                        : <span className="history-cat">{kindLabel(triageItem)}</span>
                      }
                      <span>sitting {daysSitting(triageItem)} days</span>
                    </div>
                  </div>
                  {/* The three choices, in plain words. Under the hood these
                      are still accept / snooze / decline (see triageDecide). */}
                  <div className="triage-question">Still want to do this?</div>
                  <div className="triage-actions">
                    <button className="triage-btn keep" disabled={triageBusy} onClick={() => triageDecide(triageItem, 'accept')}>
                      <span>
                        <span className="triage-label">Keep it</span>
                        <span className="triage-desc">Yes, it stays where it is. I'll check again in 2 weeks if it's still there.</span>
                      </span>
                    </button>
                    <button className="triage-btn" disabled={triageBusy} onClick={() => triageDecide(triageItem, 'snooze')}>
                      <span>
                        <span className="triage-label">Not now</span>
                        <span className="triage-desc">Can't decide yet. Ask me again in 2 weeks.</span>
                      </span>
                    </button>
                    <button className="triage-btn letgo" disabled={triageBusy} onClick={() => triageDecide(triageItem, 'decline')}>
                      <span>
                        <span className="triage-label">Let it go</span>
                        <span className="triage-desc">Not doing it. Removes it from its list. You can restore it from History.</span>
                      </span>
                    </button>
                  </div>
                  {status && <div className={`status ${status.type}`}>{status.msg}</div>}
                  <button className="triage-skip" onClick={() => go('today')}>Skip the rest for now</button>
                </>
              )}
            </div>
          )}
        </main>
      </div>

      {/* ── Capture sheet ─────────────────────────────────────────────
          The + opens this over whatever screen you're on. Speak, type or
          photograph a list; Sorter files each thing where it belongs.
          Closing it keeps what you've typed, so a stray tap loses nothing. */}
      {showCapture && (
        <div className="picker-overlay" onClick={closeCapture}>
          <div className="picker-sheet" role="dialog" aria-label="Capture" onClick={e => e.stopPropagation()}>
            <div className="sheet-grab" />
            {reviewItems === null ? (
              <>
                <div className="sheet-head">
                  <h2 className="sheet-title">What's on your mind?</h2>
                  <button className="sheet-close" onClick={closeCapture}>Close</button>
                </div>
                <label className="dump-hint" htmlFor="capture-text" style={{display:'block'}}>
                  Say it all in one go. Sorter files each thing into tasks, sessions, ideas and the rest.
                </label>
                <textarea
                  id="capture-text"
                  className="sheet-input dump-area"
                  value={dumpText}
                  onChange={e => setDumpText(e.target.value)}
                  placeholder="e.g. Need to call the school, pick up milk, remind Sam about the thing..."
                />

                {/* Hidden file input driving the camera button below.
                    accept + capture make iPhone Safari offer the camera
                    directly, while still allowing photo-library picks. */}
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  style={{ display: 'none' }}
                  onChange={handlePhotoSelect}
                />

                <div className="cap-controls">
                  <button
                    className="camera-btn"
                    disabled={isProcessing}
                    onClick={() => photoInputRef.current?.click()}
                    aria-label="Photograph a handwritten list"
                  >
                    <Icon name="camera" />
                  </button>
                  {speechSupported && (
                    <>
                      <button
                        className={`mic-btn${isListening ? ' listening' : ''}`}
                        onClick={toggleMic}
                        aria-label={isListening ? 'Stop listening' : 'Speak'}
                      >
                        <Icon name={isListening ? 'stop' : 'mic'} size={34} />
                      </button>
                      {/* An empty box the size of the camera button, so the
                          mic sits dead centre. */}
                      <div className="cap-spacer" aria-hidden="true" />
                    </>
                  )}
                </div>
                <div className="mic-label">
                  {isProcessing ? 'Working on it…' : isListening ? 'Listening… tap to stop' : speechSupported ? 'Tap to speak' : 'Type above, or photograph a list'}
                </div>

                <button
                  className="dump-btn"
                  disabled={isProcessing || !dumpText.trim()}
                  onClick={processDump}
                >
                  {isProcessing ? 'Sorting…' : 'Sort it out for me'}
                </button>
                {status && <div className={`status ${status.type}`}>{status.msg}</div>}
              </>
            ) : (
              <>
                {/* Review -- photo results only. Text dumps go straight in;
                    a photo can misread a word or a line, so you check it
                    before anything is saved. */}
                <div className="sheet-head">
                  <h2 className="sheet-title">From your photo</h2>
                </div>
                <div className="dump-hint">
                  Fix anything that's off, remove what doesn't belong, then add the rest.
                </div>
                {reviewItems.length === 0 && <div className="empty">Nothing left to add</div>}
                {reviewItems.map(row => (
                  <div key={row.localId} className="task">
                    <input
                      className="task-edit"
                      aria-label="Item text"
                      value={row.text}
                      onChange={e => {
                        const val = e.target.value
                        setReviewItems(prev => prev.map(r => r.localId === row.localId ? { ...r, text: val } : r))
                      }}
                    />
                    <span className="review-pill">{reviewPillLabel(row)}</span>
                    <button
                      className="del"
                      aria-label={`Remove: ${row.text}`}
                      onClick={() => setReviewItems(prev => prev.filter(r => r.localId !== row.localId))}
                    >×</button>
                  </div>
                ))}
                <button
                  className="dump-btn"
                  style={{marginTop: 16}}
                  disabled={isProcessing || reviewItems.length === 0}
                  onClick={confirmReviewedItems}
                >
                  {isProcessing ? 'Adding…' : 'Add all'}
                </button>
                <button className="picker-cancel" onClick={() => setReviewItems(null)}>Cancel</button>
                {status && <div className={`status ${status.type}`}>{status.msg}</div>}
              </>
            )}
          </div>
        </div>
      )}

      {/* ── Pick for today ── tap a task to put it on today's list */}
      {showPick && (
        <div className="picker-overlay" onClick={() => setShowPick(false)}>
          <div className="picker-sheet" role="dialog" aria-label="Pick for today" onClick={e => e.stopPropagation()}>
            <div className="sheet-grab" />
            <div className="sheet-head">
              <h2 className="sheet-title">Pick for today</h2>
              <button className="sheet-close" onClick={() => setShowPick(false)}>Done</button>
            </div>
            <div className="sheet-note">
              {todayTasks.length === 0
                ? 'Tap what you want to get to today. A handful is plenty.'
                : todayTasks.length >= 5
                  ? `${todayTasks.length} picked. That's a full day.`
                  : `${todayTasks.length} picked for today.`}
            </div>
            {pickable.length === 0 && <div className="empty">Nothing left to pick.</div>}
            {pickOrder.map(cat => {
              const items = pickable.filter(t => t.cat === cat)
              if (!items.length) return null
              return (
                <div key={cat}>
                  <div className="sheet-label">{cat === 'Today' ? 'From an earlier day' : cat}</div>
                  {items.map(t => (
                    <div key={t.id} className="task">
                      <button className="chk" aria-label={`Add to today: ${t.text}`} onClick={() => setTodayFlag(t.id, true)}>
                        <span className="ring add"><Icon name="plus" size={14} stroke={2.6} /></span>
                      </button>
                      <button className="task-txt" onClick={() => setTodayFlag(t.id, true)}>{t.text}</button>
                    </div>
                  ))}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* ── Row sheet ── edit the text, move it, or delete it.
          Closing the sheet (Done, or a tap outside) saves the text. */}
      {sheet && sheetItem && (
        <div className="picker-overlay" onClick={() => sheetDo(null)}>
          <div className="picker-sheet" role="dialog" aria-label="Edit item" onClick={e => e.stopPropagation()}>
            <div className="sheet-grab" />
            <div className="sheet-head">
              <h2 className="sheet-title">
                {sheet.kind === 'task' ? 'Task' : sheet.kind === 'session' ? 'Session' : (LIST_LABELS[sheet.listType] || 'Item')}
              </h2>
              <button className="sheet-close" onClick={() => sheetDo(null)}>Done</button>
            </div>
            <textarea
              className="sheet-input"
              rows={3}
              aria-label="Text"
              value={sheetText}
              onChange={e => setSheetText(e.target.value)}
            />

            {sheet.kind === 'task' && (
              <>
                <button className="picker-cancel" onClick={() => sheetDo(() => setTodayFlag(sheetItem.id, sheetItem.today_on !== todayStr))}>
                  {sheetItem.today_on === todayStr ? 'Take off today' : 'Add to today'}
                </button>
                <div className="sheet-label">Move to</div>
                <div className="picker-grid">
                  {taskSections.map(cat => (
                    <button
                      key={cat}
                      className={`picker-cat${sheetItem.cat === cat ? ' active' : ''}`}
                      onClick={() => sheetDo(() => moveTaskToCat(sheetItem.id, cat))}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* Ideas can become a task or a session; Wishlist items can
                become a gift for someone. */}
            {sheet.kind === 'list' && sheet.listType === 'ideas' && (
              <button className="picker-cancel" onClick={() => sheetDo(() => setPromotingIdea(sheetItem))}>Make this a task or session</button>
            )}
            {sheet.kind === 'list' && sheet.listType === 'wishlist' && (
              <button className="picker-cancel" onClick={() => sheetDo(() => moveWishlistToGift(sheetItem))}>Make this a gift for someone</button>
            )}

            <button
              className="danger-btn"
              onClick={() => sheetDo(() => sheet.kind === 'list'
                ? deleteListItem(sheetItem.id, sheet.listType)
                : deleteTask(sheetItem.id, sheet.kind === 'session'))}
            >
              Delete
            </button>
          </div>
        </div>
      )}

      {/* Promote an idea: every task category plus Session as the
          destinations. Nothing moves until one is tapped. */}
      {promotingIdea && (
        <div className="picker-overlay" onClick={() => setPromotingIdea(null)}>
          <div className="picker-sheet" role="dialog" aria-label="Make this a task or session" onClick={e => e.stopPropagation()}>
            <div className="sheet-grab" />
            <div className="sheet-head">
              <h2 className="sheet-title">Make this a…</h2>
              <button className="sheet-close" onClick={() => setPromotingIdea(null)}>Cancel</button>
            </div>
            <div className="picker-task-preview">{promotingIdea.text}</div>
            <div className="picker-grid">
              {CATS.map(cat => (
                <button key={cat} className="picker-cat" onClick={() => promoteIdea(cat)}>{cat}</button>
              ))}
              <button className="picker-cat" onClick={() => promoteIdea('session')}>Session</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Toast ── role="status" lets a screen reader announce it */}
      {toast && (
        <div className="toast" role="status">
          <span>{toast.msg}</span>
          {toast.undo && <button className="toast-undo" onClick={runUndo}>Undo</button>}
        </div>
      )}
    </>
  )
}
