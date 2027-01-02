/* The What If Atlas: the words of every project in the Hands On folder.
 * TAG: DATA-HANDSON
 * js/handson.js shows them, and tools/handson_pages.cjs turns each one into a page to print, so both always say the same.
 * After changing this file, run `npm run pages`. Every project is open to everyone, and has nothing to do with stars.
 *   from   the game it goes with          art    its studio picture, and the animation it plays
 *   ask    the question to test           time   how long it takes
 *   care   what a grown-up needs to know  table  what to write down: the columns, and the rows
 *   think  questions for afterwards       why    the answer, by age. It needs facts in js/data/facts.js */
export const PROJECTS = [
  { id: 'cups', name: 'The Drip Test', from: 'The River', art: 'two_paper_cups_test', anim: 'drip', time: '20 minutes',
    ask: 'Which one holds on to water better, sand or garden soil?',
    need: ['2 paper cups', '2 clear glasses that the cups can sit on', 'Dry sand', 'Dry garden soil', 'Water and a measuring cup', 'A sharp pencil'],
    care: 'A grown-up pokes the holes. Wash your hands after you touch soil.',
    steps: ['Ask a grown-up to poke 4 small holes in the bottom of each paper cup.', 'Fill one cup halfway with sand. Fill the other halfway with garden soil.', 'Set each cup on top of a clear glass.', 'Guess: which cup will drip more?', 'Pour half a cup of water into each one. Use the same amount, to be fair.', 'Wait 5 minutes. Then look at how much water is in each glass.'],
    table: { cols: ['', 'My guess', 'How much water dripped out?'], rows: ['Sand', 'Garden soil'] },
    think: ['Which one kept more water?', 'Where would you plant wheat, and why?'],
    why: { 6: 'Sand has big grains with big gaps. Water runs right through! Soil has tiny grains that hold on to it.', 8: 'Sand has big grains, so water runs through the gaps. The silt and clay in soil have tiny grains that hold more water. That is why farmers by the Nile loved the flood’s mud.' }, facts: ['soil', 'mud'] },
  { id: 'seeds', name: 'The Seed Race', from: 'The River', art: 'seed_pots', anim: 'grow', time: '3 weeks, a few minutes a day',
    ask: 'Do seeds grow better in sand or in soil?',
    need: ['2 small pots or cups with holes in the bottom', 'A tray to catch drips', 'Sand', 'Potting soil', '6 bean or wheat seeds', 'Water and a spoon', 'A ruler'],
    care: 'Seeds and soil are not for eating. Wash your hands after you touch them.',
    steps: ['Fill one pot with sand and the other with potting soil.', 'Plant 3 seeds in each pot, as deep as the tip of your finger.', 'Write “sand” and “soil” on the pots, and put both in the same sunny window.', 'Guess: which seeds will grow taller?', 'When the pots feel dry, give both the same number of spoons of water.', 'Once a week, measure the tallest plant in each pot.'],
    table: { cols: ['Tallest plant', 'Week 1', 'Week 2', 'Week 3'], rows: ['Sand', 'Soil'] },
    think: ['Which plants look stronger? How can you tell?', 'What did you keep the same in both pots, to be fair?'],
    why: { 6: 'Soil holds water, and it has food for plants. Did your seeds agree?', 8: 'Soil has tiny grains that hold more water and more plant food than sand. Your plants may still surprise you. Scientists write down what really happened, not what they hoped for!' }, facts: ['soil'] },
  { id: 'tear', name: 'The Tearing Test', from: 'The Two Lands', art: 'papyrus_sheet', anim: null, time: '10 minutes',
    ask: 'Does newspaper tear the same in both directions?',
    need: ['2 sheets of newspaper of the same size', 'A pencil'],
    care: 'Newspaper ink can rub off on your hands, so wash them afterwards.',
    steps: ['Lay both sheets the same way up, so you can read them.', 'Guess: which way will tear straighter, top to bottom or side to side?', 'Tear the first sheet slowly from top to bottom.', 'Tear the second sheet slowly from side to side.', 'Put the torn edges next to each other and compare them.', 'Hold a torn edge up to the light. Can you see tiny fibers?'],
    table: { cols: ['', 'My guess', 'Draw the torn edge'], rows: ['Top to bottom', 'Side to side'] },
    think: ['Which tear was straighter?', 'How could you lay two sheets together so that they are strong both ways?'],
    why: { 6: 'Paper is made of tiny fibers. Most of them lie one way, so it tears straight that way.', 8: 'Most of the fibers in newspaper line up in one direction. A tear that runs along them is straight, and a tear across them is ragged. Egyptians crossed two layers of papyrus, one each way, so a sheet was strong in both directions.' }, facts: ['newspaper', 'layers', 'fibers'] },
  { id: 'boat', name: 'The Clay Boat', from: '20 Years on the Nile', art: 'clay_boat', anim: 'sink', time: '30 minutes',
    ask: 'What shape of boat can carry the most stones?',
    need: ['A ball of modeling clay, the kind that does not melt in water', 'A big bowl of water', 'A pile of small stones or coins, all about the same size', 'A towel'],
    care: 'Keep small stones and coins away from little children. Never leave a small child alone with water.',
    steps: ['Roll the clay into a ball and put it in the water. What happens?', 'Dry the clay. Now shape the same clay into a boat with a flat bottom and tall sides.', 'Guess: how many stones will it carry?', 'Float your boat, and add one stone at a time until it sinks.', 'Count the stones. Do not count the one that sank it.', 'Change the shape and try again. Can you beat your record?'],
    table: { cols: ['Draw the shape', 'My guess', 'Stones it carried'], rows: ['1', '2', '3'] },
    think: ['What was different about your best boat?', 'Where in the boat did you put the stones? Did it matter?'],
    why: { 6: 'A wide boat pushes lots of water out of the way. The water pushes back and holds it up!', 8: 'A wide, flat shape pushes more water out of the way, and the water pushes back up harder. The same clay in a ball pushes away only a little water, so it sinks. Boats on the Nile carried huge blocks of stone this way.' }, facts: ['clayboat', 'granite'] },
  { id: 'ramp', name: 'The Ramp Pull', from: '20 Years on the Nile', art: 'ramp_and_block', anim: 'pull', time: '20 minutes',
    ask: 'Is it easier to lift a heavy thing, or to pull it up a ramp?',
    need: ['A long, smooth board', 'Some thick books to hold up the board', 'One more heavy book to pull', 'String', 'A strong rubber band', 'A ruler'],
    care: 'Keep the rubber band away from faces, and your toes away from the book.',
    steps: ['Tie string around the heavy book, and tie the rubber band to the string.', 'Lift the book by the rubber band. Measure how long the rubber band gets.', 'Rest one end of the board on a stack of books to make a ramp.', 'Guess: will the rubber band stretch more or less on the ramp?', 'Pull the book slowly up the ramp, and measure the rubber band again.', 'Take away some of the books, so the ramp is less steep. Pull and measure once more.'],
    table: { cols: ['', 'My guess', 'How long was the rubber band?'], rows: ['Lifting', 'Steep ramp', 'Gentle ramp'] },
    think: ['Which way was easiest? Which way was the longest?', 'If you built a pyramid, what kind of ramp would you choose?'],
    why: { 6: 'A ramp makes the pull easier, but you have to pull for longer.', 8: 'A longer rubber band means a harder pull. On a ramp, you can pull more gently, but over a longer way. The pyramid builders most likely used ramps too, but experts do not agree on their shape.' }, facts: ['ramppull', 'ramps'] },
];
/** Where a project's page to print is. */
export const pageOf = p => `assets/handson/${p.id}.pdf`;
/** The name of the saved file. */
export const fileOf = p => `${p.name.replaceAll(' ', '-')}.pdf`;
