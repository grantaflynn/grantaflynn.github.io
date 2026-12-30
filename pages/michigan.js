PAGES.michigan = {
  lede: 'Data science major, entrepreneurship minor, class of 2028.',
  facts: [['Studying', 'Data science, College of LSA'], ['Minor', 'Entrepreneurship'], ['GPA', '3.5 of 4.0'], ['Graduating', 'May 2028']],
  body: `
  <section class="say">
    <p>Data science to me brings together a variety of skills that are all meaningful and valuable. Communication, math, programming, business, logic. Data science delivers tangible and insightful change to organizations or proccesses, and that is where the excitement lies for me.</p></section>
  <section class="wide"><div class="terms" id="terms"></div><p class="note" style="margin-top:14px">Five semesters done, three to go.</p></section>
  <section class="sec"><h2>What I’ve studied</h2><ul class="list">
    <li><b>Statistics</b><span>Statistics and AI, applied regression</span></li>
    <li><b>Working with data</b><span>Data manipulation, scientific computing in R, introduction to data science</span></li>
    <li><b>Computer science</b><span>Data structures and algorithms, programming and data structures, elementary programming concepts</span></li></ul></section>
  <section class="sec"><h2>First semester, first prize</h2><div>
    <p>At the end of my first programming course, our final project won the grand prize for most creative solution at the Fall 2024 EECS 183 Showcase.</p></div></section>`,
  mount(root) { root.querySelector('#terms').innerHTML = ['Fall 2024', 'Winter 2025', 'Fall 2025', 'Winter 2026', 'Fall 2026', 'Winter 2027', 'Fall 2027', 'Winter 2028'].map((t, i) => `<div class="${i < 5 ? 'done' : ''}"><i></i><span>${t}</span></div>`).join(''); }
};
