---
permalink: /
layout: single
author_profile: true
recent_photos:
  - image_path: "about-gallery/00006455 (1).jpg"
    alt: "Sea stack and cliffs along a rocky coastline"
    caption: "Davenport, CA"
  - image_path: about-gallery/IMG_2013.JPG
    alt: "Seals resting on a sandy shore above the surf"
    caption: "Cape Cross, Namibia"
  - image_path: about-gallery/IMG_4314.JPG
    alt: "Bird taking flight over a grassy wetland"
    caption: "Okavango Delta, Botswana"
  - image_path: about-gallery/IMG_6528.JPG
    alt: "Kelp washed up on a sandy beach"
    caption: "Half Moon Bay, CA"
  - image_path: about-gallery/IMG_6789.JPG
    alt: "Surfers and a breaking wave at sunset"
    caption: "West Cliff, CA"
  - image_path: about-gallery/IMG_7359.JPG
    alt: "Whale surfacing and spouting on calm water"
    caption: "Whidbey Island, WA"
redirect_from: 
  - /about/
  - /about.html
---

<div class="home-intro">
<p>Welcome to my site. I am a PhD candidate in the Economics Department at <a href="https://economics.ucsc.edu/">UC Santa Cruz</a>. Previously I was a Policy Economist at the <a href="https://www.theigc.org/people/allegra-saggese">International Growth Centre</a> and Research Assistant in the <a href="https://www.lse.ac.uk/economics">Department of Economics at LSE</a>. From 2019-2021, I worked at <a href="https://www.mckinsey.com/capabilities/sustainability/how-we-help-clients">McKinsey & Company</a>. I hold an MSc in <a href="https://www.lse.ac.uk/geography-and-environment">Environmental Economics and Climate Change</a> from the LSE and a BS in Environmental Economics and Policy and BA in Rhetoric from UC Berkeley.</p>

<p>I study firms, mines and environmental issues in developing economies. I use spatial and micro-level data to inform my work.</p>

<p>Find my CV <a href="/files/Saggese-2027-CV.pdf">here</a>.</p>

{% assign latest_blog = site.talks | sort: "date" | where_exp: "item", "item.link != nil" | last %}
{% if latest_blog %}<p>&rarr; <em><a href="{{ latest_blog.link }}" style="color: #E91E8C;">New: {{ latest_blog.title }} [{{ latest_blog.date | date: "%B %Y" }}]</a></em></p>{% endif %}
</div>

<div style="margin-top: 3em;"></div>

<h3 style="font-weight: normal;">I take photos on digital (Canon EOS1200D) and film (Nikon N8008, Pentax K1000)</h3>
<style>
  .carousel { position: relative; margin: 1.5em 0 2em; }
  .carousel__track {
    display: flex; overflow-x: auto; scroll-snap-type: x mandatory; scroll-behavior: smooth;
    border-radius: 10px; scrollbar-width: none;
  }
  .carousel__track::-webkit-scrollbar { display: none; }
  .carousel__slide { flex: 0 0 100%; position: relative; scroll-snap-align: center; }
  .carousel__slide a { display: block; border: 0; }
  .carousel__slide img {
    width: 100%; height: 460px; object-fit: cover; display: block; cursor: zoom-in;
  }
  .carousel__caption {
    position: absolute; left: 0; bottom: 0; padding: 0.35em 0.8em; font-size: 0.75em;
    background: rgba(249,246,240,0.85); color: #011627; border-top-right-radius: 8px;
  }
  .carousel__btn {
    position: absolute; top: 50%; transform: translateY(-50%);
    background: rgba(249,246,240,0.85); border: 0; border-radius: 50%;
    width: 2.2em; height: 2.2em; font-size: 1.1em; line-height: 1; cursor: pointer; color: #011627;
  }
  .carousel__btn--prev { left: 0.6em; }
  .carousel__btn--next { right: 0.6em; }
  .carousel__dots { text-align: center; margin-top: 0.6em; }
  .carousel__dot {
    width: 8px; height: 8px; border-radius: 50%; border: 0; padding: 0; margin: 0 4px;
    background: #ccc; cursor: pointer;
  }
  .carousel__dot.is-active { background: #011627; }
  @media (max-width: 600px) { .carousel__slide img { height: 280px; } }
</style>

{% include base_path %}
<div class="carousel" id="photo-carousel">
  <div class="carousel__track">
    {% for img in page.recent_photos %}
    <div class="carousel__slide">
      <a href="{{ img.image_path | uri_escape | prepend: '/images/' | prepend: base_path }}" class="image-popup">
        <img src="{{ img.image_path | uri_escape | prepend: '/images/' | prepend: base_path }}" alt="{{ img.alt }}" loading="lazy">
      </a>
      {% if img.caption and img.caption != "" %}<div class="carousel__caption">{{ img.caption }}</div>{% endif %}
    </div>
    {% endfor %}
  </div>
  <button class="carousel__btn carousel__btn--prev" aria-label="Previous photo">&#8249;</button>
  <button class="carousel__btn carousel__btn--next" aria-label="Next photo">&#8250;</button>
  <div class="carousel__dots"></div>
</div>

<script>
(function () {
  var root = document.getElementById('photo-carousel');
  var track = root.querySelector('.carousel__track');
  var slides = track.querySelectorAll('.carousel__slide');
  var dotsWrap = root.querySelector('.carousel__dots');
  var n = slides.length, i = 0, timer = null;
  for (var k = 0; k < n; k++) {
    var d = document.createElement('button');
    d.className = 'carousel__dot'; d.setAttribute('aria-label', 'Photo ' + (k + 1));
    d.addEventListener('click', (function (k) { return function () { go(k); }; })(k));
    dotsWrap.appendChild(d);
  }
  var dots = dotsWrap.children;
  function mark() { for (var k = 0; k < n; k++) dots[k].classList.toggle('is-active', k === i); }
  function go(k) { i = (k + n) % n; track.scrollTo({ left: i * track.clientWidth }); mark(); }
  track.addEventListener('scroll', function () {
    var j = Math.round(track.scrollLeft / track.clientWidth);
    if (j !== i) { i = j; mark(); }
  });
  root.querySelector('.carousel__btn--prev').addEventListener('click', function () { go(i - 1); });
  root.querySelector('.carousel__btn--next').addEventListener('click', function () { go(i + 1); });
  function start() { stop(); timer = setInterval(function () { go(i + 1); }, 5000); }
  function stop() { if (timer) clearInterval(timer); timer = null; }
  root.addEventListener('mouseenter', stop);
  root.addEventListener('mouseleave', start);
  mark(); start();
})();
</script>
