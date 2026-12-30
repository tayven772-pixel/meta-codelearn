import type { Course, CourseLesson, CourseLevel, CourseQuizQuestion } from './types';

const q = (question: string, options: string[], answerIndex: number, explanation: string): CourseQuizQuestion =>
  ({ question, options, answerIndex, explanation });
const lesson = (id: string, title: string, concept: string, level: CourseLevel, minutes: number,
  explanation: string, example: string, prompt: string, starter: string, answer: string, hint: string,
  feedback: string, quiz: CourseQuizQuestion[], answerKind: 'output' | 'code' = 'code', alternatives: string[] = []): CourseLesson =>
  ({ id, title, concept, level, minutes, explanation, example,
    exercise: { prompt, starter, answerKind, acceptedAnswers: [answer, ...alternatives], hint, explanation: feedback }, quiz });

export const htmlCssCourse: Course = {
  languageId: 'html-css',
  title: 'HTML & CSS: build accessible responsive websites',
  description: 'Design web pages without JavaScript: start with semantic markup, learn layout and the cascade, and create a responsive, keyboard-friendly resource directory.',
  lessons: [
    lesson('document-structure', 'Write a web document', 'HTML document structure', 'beginner', 7,
      'HTML describes content. A document begins with the doctype, followed by html, head for metadata, and body for visible content. The title element names the browser tab; headings in the body name the page.',
      `<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><title>Study notes</title></head>
  <body><h1>Welcome to the study guide</h1></body>
</html>`,
      'Fill the missing opening tag for visible page content. Enter only the tag, including angle brackets.', `<!doctype html>
<html lang="en">
  <head><title>Journal</title></head>
  ___
    <h1>Daily journal</h1>
  </body>
</html>`, '<body>',
      'The visible content belongs inside the element whose closing tag is shown.', 'body holds the content rendered in the page.', [
        q('Where does the browser-tab title belong?', ['Inside a button','In head','In a footer'],1,'The title element in head sets the document title.'),
        q('What is the doctype for?', ['Identify an HTML document for standards mode','Create the page heading','Apply a color'],0,'The HTML doctype requests standards-mode rendering.'),
        q('Which element contains visible page content?', ['html only','title','body'],2,'The body contains page content.'),
      ]),
    lesson('semantic-content', 'Organize meaningful sections', 'Headings and semantic landmarks', 'beginner', 8,
      'Use headings in a logical hierarchy and choose semantic elements according to their meaning. main is the primary page content, nav is a navigation landmark, and article is self-contained content. Semantics help assistive technology.',
      `<header><h1>Garden club</h1></header>
<nav aria-label="Site"><a href="#events">Events</a></nav>
<main>
  <section id="events"><h2>Upcoming events</h2></section>
</main>
<footer>Garden club</footer>`,
      'Fill the missing opening tag that defines the primary content landmark. Enter the tag only.', `<header><h1>Workshop</h1></header>
___
  <article><h2>Getting started</h2><p>First steps.</p></article>
</main>
<footer>Workshop</footer>`, '<main>',
      'The primary-content landmark has the matching closing tag after article.', 'main represents the page’s principal content.', [
        q('Which element represents navigation links?', ['nav','strong','span'],0,'nav gives navigation meaningful structure.'),
        q('After a page h1, which heading normally begins a major section?', ['h6','h2','h5'],1,'h2 is the next logical level.'),
        q('What is appropriate for a standalone blog post?', ['br','style','article'],2,'article represents self-contained content.'),
      ]),
    lesson('links-fragments', 'Connect pages and sections', 'Links, relative URLs and fragments', 'beginner', 8,
      'Anchor elements use href to identify a destination. Relative URLs refer to paths from the current document. A fragment starting with # targets an element’s unique id in the same page. Make link text describe the destination.',
      `<nav><a href="lessons.html">All lessons</a>
<a href="#resources">Jump to resources</a></nav>
<section id="resources"><h2>Resources</h2></section>`,
      'Enter only the href attribute value that jumps to the shown section.', `<a href="___">Practice exercises</a>
<section id="practice"><h2>Practice exercises</h2></section>`, '#practice',
      'A same-page fragment begins with # and uses the target id.', 'href="#practice" links to the element whose id is practice.', [
        q('What does href="#contact" target?', ['A page with file extension contact','An element with id contact','A CSS class contact'],1,'The fragment references a matching id.'),
        q('Which label is most descriptive for a link to a recipe?', ['Click here','More','Read the pancake recipe'],2,'Descriptive text gives context outside the surrounding paragraph.'),
        q('What is an example of a relative URL?', ['about.html','https://example.org/about','mailto:a@example.org'],0,'A relative URL resolves against the current document URL.'),
      ]),
    lesson('images-alt', 'Make images meaningful', 'Image attributes and alt text', 'beginner', 9,
      'img uses src to load an image and alt to communicate its purpose when unavailable or read by assistive technology. Choose useful alt text for informative images. A purely decorative image should have an empty alt attribute.',
      `<figure>
  <img src="chart.png" alt="Sales rise from March to May">
  <figcaption>Spring sales</figcaption>
</figure>
<img src="divider.png" alt="">`,
      'Fill in the missing alternative text for a purely decorative flourish. Enter the complete attribute, including quotes.', `<img src="decorative-sparkle.svg" ___>`, 'alt=""',
      'A decorative image should be skipped by assistive technology, not described as decoration.', 'An empty alt tells screen readers the decorative image provides no meaningful content.', [
        q('Which attribute supplies image alternative text?', ['alt','title only','src'],0,'alt conveys the image’s purpose or contents.'),
        q('Which alt is appropriate for an informative chart?', ['"image"','"Attendance increased each month"','""'],1,'Useful alt communicates the essential information.'),
        q('Why provide intrinsic width and height where known?', ['To disable resizing','To hide the img','To reserve layout space while the image loads'],2,'Dimensions help reduce layout jumps.'),
      ], 'code', ["alt=''"]),
    lesson('forms-labels', 'Collect information accessibly', 'Form controls and labels', 'beginner', 10,
      'A form groups controls for collecting input. Connect label and input with a matching for and id, and use an appropriate input type. A placeholder is not a replacement for a visible label.',
      `<form>
  <label for="email">Email address</label>
  <input id="email" name="email" type="email" required>
  <button type="submit">Join</button>
</form>`,
      'Enter the missing for attribute value so the visible label is associated with the input.', `<label for="___">Search term</label>
<input id="query" name="q" type="search">`, 'query',
      'The label references the control’s id, not its name.', 'Matching for="query" to id="query" associates the label.', [
        q('Which input type helps request an email address?', ['number','email','button'],1,'type=email supplies the appropriate input semantics.'),
        q('Which attribute must match label for?', ['id','name only','placeholder'],0,'for is matched to the control id.'),
        q('Is a placeholder alone a sufficient visible label?', ['Always','Only on mobile','No'],2,'Placeholder text disappears and is not a persistent label.'),
      ]),
    lesson('selectors-specificity', 'Target the correct element', 'Selectors and CSS specificity', 'intermediate', 12,
      'CSS rules select HTML elements. A type selector matches tags; .class matches a class; #id matches an ID. For competing normal rules of the same origin, ID selectors outweigh class selectors, which outweigh type selectors.',
      `<p class="note" id="welcome">Welcome</p>
<style>
p { color: gray; }
.note { color: teal; }
#welcome { color: navy; }
</style>`,
      'What named color is the paragraph? Enter the color name only.', `<p class="highlight" id="status">Ready</p>
<style>
p { color: gray; }
#status { color: purple; }
.highlight { color: green; }
</style>`, 'purple',
      'An ID selector is more specific than a class selector, even if the class rule is later.', 'The ID rule wins on specificity, so purple applies.', [
        q('How do you select elements with class card?', ['#card','.card','card()'],1,'A dot denotes a class selector.'),
        q('Which selector has greater specificity?', ['#status','.status with same origin','They are equal'],0,'An ID selector carries greater specificity than a class selector.'),
        q('Which selector matches all paragraph elements?', ['.p','#p','p'],2,'The element name is a type selector.'),
      ], 'output'),
    lesson('cascade-inheritance', 'Resolve competing styles', 'Cascade, source order and inheritance', 'intermediate', 12,
      'If competing rules have equal specificity and the same origin/importance, the later declaration wins. Properties such as color often inherit from an ancestor when no direct rule overrides them. Margin and border generally do not inherit.',
      `<section class="panel"><p>Read me</p></section>
<style>
.panel { color: navy; }
.panel { color: maroon; }
</style>`,
      'What named color does the paragraph inherit?', `<div class="box"><p>Details</p></div>
<style>
.box { color: green; }
.box { color: blue; }
</style>`, 'blue',
      'Both .box rules have equal specificity; the second wins and the paragraph inherits color.', 'The container’s resolved color is blue and the descendant inherits it.', [
        q('If equal-specificity normal declarations compete, what breaks a tie?', ['Source order: later wins','Longest color name','Element size'],0,'Later source order wins when higher cascade factors tie.'),
        q('Which property commonly inherits?', ['margin','color','border'],1,'Text color generally inherits; box dimensions do not.'),
        q('Does inheritance beat a direct color declaration on the child?', ['Yes','Only for div','No'],2,'A direct declaration on the child takes precedence over inheritance.'),
      ], 'output'),
    lesson('box-model', 'Measure the actual box', 'Box model and box-sizing', 'intermediate', 13,
      'A CSS box consists of content, padding, border, and margin. With content-box, width excludes padding and border. With border-box, declared width includes padding and border. Margin remains outside the box.',
      `<div class="card">Details</div>
<style>
.card { box-sizing: border-box; width: 240px; padding: 16px; border: 2px solid; }
</style>`,
      'What is the outer border-box width in pixels, excluding margins? Enter only the number.', `<div class="card">Info</div>
<style>
.card { box-sizing: content-box; width: 200px; padding: 10px; border: 5px solid; margin: 12px; }
</style>`, '230',
      'Add both sides of the padding and border; exclude margins.', '200 + 2×10 + 2×5 equals 230px.', [
        q('Which part lies between content and border?', ['Margin','Padding','Outline'],1,'Padding is internal space around content.'),
        q('Which setting includes padding and border in declared width?', ['content-box','display:flex','border-box'],2,'border-box includes the padding and border.'),
        q('What is the margin’s location?', ['Outside the border','Inside content','Inside the padding'],0,'Margin separates the element from its neighbors.'),
      ], 'output', ['230px']),
    lesson('flexbox', 'Align rows, columns and space', 'Flexbox main and cross axes', 'intermediate', 15,
      'Flexbox arranges items along one main axis. flex-direction defines that axis; justify-content distributes items along it, align-items operates on the cross axis, and gap adds space between items.',
      `<div class="actions"><button>Save</button><button>Cancel</button></div>
<style>
.actions { display: flex; flex-direction: row; gap: 12px; justify-content: center; align-items: center; }
</style>`,
      'Fill the missing justify-content value to put equal free space between items with no space before the first or after the last.', `<nav class="links"><a href="/">Home</a><a href="/help">Help</a></nav>
<style>.links { display: flex; justify-content: ___; }</style>`, 'space-between',
      'Choose the value that places outer items at the opposite ends.', 'space-between distributes the remaining main-axis space between items.', [
        q('Which declaration enables flex layout?', ['display: flex','position: flex','grid: true'],0,'display:flex turns direct children into flex items.'),
        q('With flex-direction: row, what does align-items control?', ['The horizontal main axis','The vertical cross axis','Text decoration'],1,'Row flex layout has a vertical cross axis.'),
        q('Which property spaces flex items without individual margins?', ['padding-only','width','gap'],2,'gap creates consistent space between items.'),
      ]),
    lesson('grid-layout', 'Lay out columns and rows', 'CSS Grid and fractional tracks', 'intermediate', 16,
      'CSS Grid works in two dimensions. grid-template-columns defines column tracks. The fr unit shares remaining free space, and repeat reduces repeated track definitions; gap spaces adjacent tracks.',
      `<div class="grid"><article>A</article><article>B</article><article>C</article></div>
<style>.grid { display:grid; grid-template-columns: 2fr 1fr; gap: 16px; }</style>`,
      'Enter the grid-template-columns value for three equal fractional columns using repeat().', `<style>
.gallery {
  display:grid;
  grid-template-columns: ___;
  gap: 1rem;
}
</style>`, 'repeat(3, 1fr)',
      'repeat takes the number of tracks and the size of each track.', 'repeat(3, 1fr) defines three tracks sharing free space equally.', [
        q('Which layout system describes rows and columns?', ['Grid','float only','text-align'],0,'Grid is a two-dimensional layout system.'),
        q('How many columns does repeat(4, 1fr) create?', ['One','Four','An unknown number'],1,'The first parameter gives the repeat count.'),
        q('What does gap affect?', ['The text size','The body margin','The space between grid tracks'],2,'gap provides track spacing.'),
      ], 'code', ['repeat(3,1fr)']),
    lesson('media-queries', 'Adapt a page to different widths', 'Mobile-first media queries', 'advanced', 17,
      'Start with a layout that fits narrow screens. Use @media (min-width: …) to add enhancements at larger widths. Place overrides after base rules and avoid assuming all displays have the same size.',
      `<style>
.cards { display:grid; grid-template-columns: 1fr; }
@media (min-width: 700px) {
  .cards { grid-template-columns: repeat(2, 1fr); }
}
</style>`,
      'At a viewport of 768 CSS pixels, how many columns are defined? Enter only the number.', `<style>
.cards { display:grid; grid-template-columns: 1fr; }
@media (min-width: 600px) {
  .cards { grid-template-columns: repeat(2, 1fr); }
}
@media (min-width: 1000px) {
  .cards { grid-template-columns: repeat(3, 1fr); }
}
</style>`, '2',
      '768 is at least 600 but below 1000.', 'Only the first media query matches, so two columns are defined.', [
        q('Which condition targets widths of 800px and larger?', ['(max-width: 800px)','(min-width: 800px)','(height: 800px)'],1,'min-width matches the threshold and wider viewports.'),
        q('What should a mobile-first base layout support?', ['Only desktops','A print page','Narrow viewports'],2,'Start with the smallest useful layout and enhance it.'),
        q('Why place equally specific media-query overrides after default rules?', ['Later matching rules win equal-specificity ties','Media queries otherwise become invalid','CSS then loads faster'],0,'Source order ensures the intended overrides apply.'),
      ], 'output'),
    lesson('focus-keyboard', 'Show keyboard users where they are', 'Keyboard focus and accessible interaction', 'advanced', 18,
      'Links and buttons are keyboard-focusable by default. Use :focus-visible for a clear focus indicator when keyboard navigation makes one necessary. Do not remove the focus outline without providing an equally visible alternative.',
      `<a href="#start">Get started</a>
<button type="button">Save</button>
<style>
a:focus-visible, button:focus-visible {
  outline: 3px solid #b45309;
  outline-offset: 3px;
}
</style>`,
      'Fill the missing pseudo-class so the visible outline targets keyboard-style focus. Include the colon.', `<style>
button___ {
  outline: 3px solid #f59e0b;
  outline-offset: 2px;
}
</style>`, ':focus-visible',
      'This pseudo-class distinguishes focus for which a visible indicator is appropriate.', 'button:focus-visible provides a prominent keyboard focus outline.', [
        q('Which is keyboard interactive by default?', ['A div with a cursor style','A span with bold text','A button'],2,'Native buttons provide keyboard semantics and behavior.'),
        q('What is the purpose of a focus outline?', ['Show the currently focused element','Remove all interaction','Change the tab title'],0,'Visible focus helps users navigate by keyboard.'),
        q('Should outline: none be used with no fallback indicator?', ['Always','No','Only on links'],1,'Removing focus visibility makes keyboard navigation difficult.'),
      ]),
    lesson('custom-properties', 'Create a reusable style system', 'CSS variables and fallbacks', 'advanced', 18,
      'Custom properties start with -- and participate in the cascade. Reference them with var(--name). A fallback like var(--name, blue) applies when the referenced property is missing or invalid as a custom property.',
      `<style>
:root { --accent: #0369a1; --space: 1rem; }
.card { border: 2px solid var(--accent); padding: var(--space); }
</style>`,
      'What named border color is used when --accent is not defined? Enter only the color name.', `<style>
.card { border: 2px solid var(--accent, teal); }
</style>`, 'teal',
      'The comma supplies a fallback value inside var().', 'Without a defined --accent, the border uses teal.', [
        q('Which syntax declares a custom property?', ['accent = green','--accent: green;','var accent:green'],1,'Custom property names begin with two hyphens.'),
        q('How is --space referenced?', ['var(--space)','use(--space)','--space()'],0,'var() resolves a named custom property.'),
        q('Where can you define shared page tokens?', ['Only inline styles','Only CSS comments',':root'],2,':root is a convenient place for page-wide inherited tokens.'),
      ], 'output'),
    lesson('responsive-sizing', 'Keep media and text within their container', 'Fluid sizing and responsive content', 'advanced', 19,
      'Use max-width to constrain a large image without stretching a smaller one; height:auto preserves aspect ratio. A responsive content wrapper with width:min(...) or max-width helps maintain readable line lengths. Relative units such as rem scale with text.',
      `<article class="content">
  <img src="photo.jpg" alt="A mountain at dawn" width="1200" height="800">
  <p>A readable article.</p>
</article>
<style>
.content { width: min(100% - 2rem, 70rem); margin-inline:auto; }
.content img { max-width: 100%; height:auto; }
</style>`,
      'Enter the missing max-width value to prevent an image exceeding its containing block while allowing a naturally smaller image to stay smaller.', `<style>
img {
  max-width: ___;
  height: auto;
}
</style>`, '100%',
      'The upper limit should equal the full width of its parent content box.', 'max-width:100% constrains the image to the available width and height:auto preserves ratio.', [
        q('Which unit relates to the root font size?', ['px','vw','rem'],2,'rem is relative to the root element’s font size.'),
        q('Which property prevents a wide image overflowing its container?', ['max-width:100%','margin-left:100%','min-width:100vw'],0,'max-width limits the rendered image width.'),
        q('Why use height:auto with a resized image?', ['To force a square crop','To maintain its intrinsic aspect ratio','To remove alt text'],1,'Automatic height follows the intrinsic proportions.'),
      ]),
    lesson('adaptive-card-layout', 'Compose a responsive website section', 'Adaptive grids and layout testing', 'advanced', 22,
      'An adaptive grid can combine repeat(auto-fit, minmax(...)) to fit as many cards as possible. Set a safe minimum such as min(100%, 16rem), and allow each card to take remaining space. Test narrow and wide layouts and keyboard focus.',
      `<main><h1>Resources</h1><div class="cards"><article>A</article><article>B</article></div></main>
<style>
.cards {
  display:grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
  gap:1rem;
}
</style>`,
      'Enter the missing keyword that collapses empty repeated tracks so existing cards can expand to fill available room.', `<style>
.cards {
  display:grid;
  grid-template-columns: repeat(___, minmax(min(100%, 16rem), 1fr));
}
</style>`, 'auto-fit',
      'The other repeat keyword auto-fill retains empty tracks; use the one that collapses them.', 'auto-fit collapses empty tracks, allowing existing items to share the remaining space.', [
        q('What does minmax(12rem, 1fr) express?', ['A minimum and flexible maximum track size','Two font sizes','An exact 12rem width always'],0,'minmax describes the range of allowed grid track sizes.'),
        q('What is a useful responsive test?', ['Only whether the CSS file is named style.css','Narrow and wide widths, checking overflow','Only whether text is bold'],1,'Viewport tests reveal broken layouts and overflowing content.'),
        q('Why use min(100%, 16rem) for the grid minimum?', ['To force 16rem everywhere','To remove the grid','To avoid forcing a wider track than the available container'],2,'The smaller of the two values is a safer minimum on narrow screens.'),
      ]),
  ],
  capstone: {
    title: 'Design the Study Studio resource directory',
    description: 'Build an accessible, responsive learning-directory page with HTML and CSS only. Create semantic header, navigation, main content, three resource cards, a simple email form, and footer. Use CSS layout tools and token-based styling to make it readable at phone and desktop widths, and demonstrate clear keyboard focus. No JavaScript is required.',
    mode: 'web',
    starter: '<!-- Use the HTML and CSS editors to build Study Studio. The starter files contain a basic scaffold. -->',
    files: {
      html: `<header class="site-header">
  <h1>Study Studio</h1>
  <!-- Add site navigation with a real link to #resources -->
</header>
<main>
  <section id="resources">
    <h2>Learning resources</h2>
    <div class="cards">
      <!-- Add three article cards for HTML, CSS and Accessibility -->
    </div>
  </section>
  <section aria-labelledby="signup-title">
    <h2 id="signup-title">Get updates</h2>
    <!-- Add a labeled email field and submit button -->
  </section>
</main>
<footer><p>Study Studio</p></footer>`,
      css: `/* Define shared color and spacing tokens. Preserve readable contrast. */
:root {
  --accent: #075985;
  --space: 1rem;
}
* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: system-ui, sans-serif;
}
.cards {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space);
}
/* Add card styles, wide-screen grid, safe sizing and :focus-visible rules. */`,
      js: '',
    },
    requirements: [
      'Use real header, nav, main, section, three article elements, and footer. Keep one h1 of Study Studio and logical h2/h3 headings.',
      'Provide one navigation link with visible descriptive text and href="#resources", pointing to the resources section.',
      'Create exactly three cards named HTML, CSS, and Accessibility, with a short meaningful description each.',
      'Use a CSS Grid mobile-first card layout: one column below 768 CSS pixels; three equal columns at 768 CSS pixels or more. Do not produce horizontal scrollbar overflow.',
      'Use shared CSS custom properties for accent and spacing, and give text and background sufficient contrast.',
      'Use a visible label for an email input whose for and id match, type="email", and a submit button. No real backend is required.',
      'Make links and form controls usable by keyboard and include a visible :focus-visible outline. Do not remove focus styles without replacement.',
    ],
    cases: [
      { label:'Phone layout', input:'Preview at a viewport width of 360 CSS pixels. Inspect how many resource cards fit side by side.', expectedOutput:'1' },
      { label:'Desktop layout', input:'Preview at a viewport width of 1024 CSS pixels. Count the resource-card columns.', expectedOutput:'3' },
      { label:'Resource navigation', input:'Click the resource navigation link. Inspect the URL fragment that identifies the destination.', expectedOutput:'#resources' },
      { label:'Required content', input:'Count the distinct resource article cards for HTML, CSS, and Accessibility.', expectedOutput:'3' },
      { label:'Form accessibility', input:'Activate the visible email label. Type yes if its input receives focus and the field has type=email, or no if either is missing.', expectedOutput:'yes' },
      { label:'Keyboard interaction', input:'Use Tab to focus the resource link or submit control. Type yes if a clearly visible outline appears without requiring a mouse, or no if not.', expectedOutput:'yes' },
    ],
    hint: 'Start with semantic elements and unique IDs. Use grid-template-columns: 1fr by default and repeat(3, 1fr) inside @media (min-width: 768px); ensure cards have min-width: 0. Style native links and controls with a visible focus indicator.',
  },
};
