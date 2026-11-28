#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const OUT_DIR = path.join(ROOT, 'public', 'images', 'art', 'shum');
const DATA_DIR = path.join(ROOT, 'src', 'data');
const OUT_JSON = path.join(DATA_DIR, 'shum-works.json');

const pickedPlan = JSON.parse(fs.readFileSync(path.join(ROOT, 'scratch', 'picked_media_plan.json'), 'utf-8'));

const WORKS_METADATA = [
  {
    slug: 'the-rock-of-history',
    title: 'the Rock of History',
    type: 'Projection mapping',
    year: 2026,
    role: 'Executive Producer',
    url: 'https://studio-shum.art/the-rock-of-history',
    videoId: '0__LjRL3ZHI',
    credit: 'SHUM',
    summary: 'A 10-minute projection mapping show across the 293-meter mountain face at Al Rafisah Dam for the Sharjah Light Festival in the UAE.',
    body: 'For the Sharjah Light Festival in the UAE, we transformed the 293-meter natural rock face at Al Rafisah Dam into a ten-minute projection mapping canvas based on archaeological research from the Mleiha Archaeological Centre. As Executive Producer, I coordinated the production across international teams, aligning complex geometric calibration on rough mountain terrain with historical storytelling. The rock shifts through ten states, concluding with an ancient astrolabe turning petroglyphs into constellations.',
    frameAlts: [
      'Wide view of the 293-meter rock surface illuminated by projection mapping at Al Rafisah Dam',
      'Geometric light patterns and shadows projected onto the uneven mountain rock face',
      'Historical architectural forms and amphorae mapped across the rocky terrain',
      'Arabic astrolabe projection turning petroglyph patterns into star constellations'
    ],
    coverAlt: 'the Rock of History projection mapping on the mountain at Al Rafisah Dam, Sharjah'
  },
  {
    slug: 'seedling',
    title: 'Seedling',
    type: 'Art installation',
    year: 2026,
    role: 'Creative Producer',
    url: 'https://studio-shum.art/seedling',
    videoId: 'GvdHT7Iv6GY',
    credit: 'Photography: Vladislav Kurganov, Nickolay Oberemchenko, Rodion Balkov, Matvey Naugolnykh',
    summary: 'A large-scale physical installation combining industrial scrap, volumetric perforated metal, and dynamic light at PROSVET festival.',
    body: 'Seedling is a large-scale physical installation where industrial scrap and volumetric perforated metal meet dynamic light and addressable LED pixels. Collaborating with architectural panel manufacturer GRADAS, I directed the production and material testing to ensure the moiré effect shifted naturally with the viewer’s movement. At the PROSVET festival, the structure breathed with rhythmic pulses, transforming raw metal into an organic, responsive organism.',
    frameAlts: [
      'Full view of the Seedling metal and LED structure illuminated at PROSVET festival',
      'Perforated metal facade with light passing through volumetric perforation',
      'Close-up of the metal structure revealing internal LED lighting and surface reflection',
      'Night view of Seedling responsive light pulses in the festival grounds'
    ],
    coverAlt: 'Seedling art installation with perforated metal panels and dynamic lighting'
  },
  {
    slug: 'alive',
    title: 'alive',
    type: 'AV performance',
    year: 2025,
    role: 'Creative Producer',
    url: 'https://studio-shum.art/alive',
    videoId: 'gJ_484fxDJs',
    credit: 'SHUM',
    summary: 'An audiovisual performance examining human and computational perceptions of light under contrasting physical environments.',
    body: 'An audiovisual performance examining how humans and machine systems perceive light under contrasting physical conditions. I produced the performance for the Outline festival, shaping the conceptual dialogue between human vulnerability and computational cold-temperature stability. We synthesized bilingual spoken voice fragments directly into the sound design, combining live acoustic instrumentation with algorithmic generative electronics.',
    frameAlts: [
      'Stage view of alive performance at Outline festival with rear screen visuals',
      'Generative visual textures exploring human and artificial perception of light',
      'High-contrast visual graphics and dual-tone projections during live performance',
      'Performer silhouette against generative projection visuals on stage'
    ],
    coverAlt: 'alive audiovisual performance with live electronic instruments and visuals'
  },
  {
    slug: 'the-source',
    title: 'the Source',
    type: 'Immersive exhibition',
    year: 2024,
    role: 'Creative Producer',
    url: 'https://studio-shum.art/the-source',
    videoId: 'v4cVdUrHN_c',
    credit: 'SHUM',
    summary: 'An exhibition of handcrafted ceramics and imperceptible electromagnetic fields in collaboration with SOMA Laboratory.',
    body: 'An immersive exhibition created in collaboration with SOMA Laboratory, exploring imperceptible electromagnetic waves through handcrafted ceramics and electromagnetic sensors. I produced the exhibition architecture, guiding how visitors use portable SOMA Ether receivers to decode hidden frequencies, spoken fragments, and environmental radio textures inside acoustic pottery. The physical space remained quiet to the eye, revealing its dense soundscape only through active spatial discovery.',
    frameAlts: [
      'Exhibition space showing handcrafted ceramic objects illuminated by directional spotlights',
      'Visitors exploring acoustic ceramic vessels using handheld SOMA Ether receivers',
      'Detail of textured ceramic object emitting modulated electromagnetic fields',
      'Wide view of the quiet installation room with multiple acoustic vessels'
    ],
    coverAlt: 'the Source exhibition room with ceramic objects and electromagnetic fields'
  },
  {
    slug: 'neutrino',
    title: 'Neutrino',
    type: 'Interactive installation',
    year: 2024,
    role: 'Creative Producer',
    url: 'https://studio-shum.art/neutrino',
    videoId: 'oEJfT6XHdT0',
    credit: 'SHUM',
    summary: 'An interactive light installation translating visitor presence into rapid particle trajectories using laser paths and haze.',
    body: 'An interactive installation capturing the elusive nature of fundamental particles as visual light anomalies. I managed the development and physical engineering of the enclosure, integrating precision laser paths with haze and sensor triggers to translate visitor presence into sudden particle trajectories. The installation balances scientific metaphor with immediate sensory engagement, premiered at Intervals festival.',
    frameAlts: [
      'Geometric laser beam matrix intersecting in dark haze atmosphere',
      'Visitor silhouette interacting with responsive laser light trajectories',
      'Laser pattern shifts in response to presence and motion sensors',
      'Monochrome view of the laser grid reflecting through dense atmosphere'
    ],
    coverAlt: 'Neutrino interactive installation with green laser beams and atmospheric haze'
  },
  {
    slug: 'narcissus',
    title: 'Narcissus',
    type: 'Sculpture',
    year: 2024,
    role: 'Creative Producer',
    url: 'https://studio-shum.art/narcissus',
    videoId: null,
    credit: 'SHUM',
    summary: 'A monolithic steel sculpture reflecting on digital vanity, observation, and identity fragmentation in the algorithmic era.',
    body: 'A monolithic sculpture reflecting on digital vanity, identity fragmentation, and observation in the algorithmic era. I produced the physical fabrication and surface treatment, balancing mirror-polished metal planes against raw stone textures. Without dynamic projection or sound, the work demands quiet contemplation of one’s own reflection disrupted by industrial geometry.',
    frameAlts: [
      'Full view of the Narcissus monolithic sculpture in an exhibition hall',
      'Fragmented reflection of the surrounding architecture on mirror-finish steel',
      'Detail of raw industrial geometry contrasting with polished surfaces',
      'Perspective view showing sharp vertical planes and visitor reflection'
    ],
    coverAlt: 'Narcissus sculpture with polished reflective metal planes and stone base'
  },
  {
    slug: 'the-web',
    title: 'the Web',
    type: 'Art installation',
    year: 2024,
    role: 'Creative Producer',
    url: 'https://studio-shum.art/the-web',
    videoId: null,
    credit: 'SHUM',
    summary: 'A five-meter physical installation confronting the irreversibility of digital traces and collective network memory.',
    body: 'A five-meter physical installation confronting the irreversibility of digital traces and online collective memory. As Creative Producer, I oversaw the spatial layout and integration of caught cultural artifacts: printed memes, leaked fragments, physical media, and woven fibrous structures. The piece materializes the invisible mesh of network surveillance into a tactile, overwhelming physical web.',
    frameAlts: [
      'Full elevation of the five-meter woven web structure in exhibition space',
      'Suspended printed artifacts, documents, and memes caught in fibrous netting',
      'Detail of layered physical materials representing digital collective memory',
      'Perspective view looking up through the interlocking web mesh'
    ],
    coverAlt: 'the Web five-meter physical installation capturing physical and digital artifacts'
  },
  {
    slug: 'microrave',
    title: 'Microrave',
    type: 'Art installation',
    year: 2023,
    role: 'Creative Producer',
    url: 'https://studio-shum.art/microrave',
    videoId: 'aV6mtQTZHHE',
    credit: 'SHUM',
    summary: 'A miniature rave installation compressed into a one-meter circular stage, complete with lasers, visuals, and synchronized sound.',
    body: 'A miniature rave installation compressed into a one-meter circular stage, reversing the industry race toward ever-larger festival stages. I produced the concept and miniature engineering, packing miniature lasers, strobes, moving heads, tiny bars, and a synchronized techno soundscape into a bird’s-eye view. Premiered at Intervals and Outline, it triggers nostalgic delight by framing adult club culture through the perspective of childhood miniatures.',
    frameAlts: [
      'Top-down view of the miniature rave stage with lasers, moving lights, and tiny crowd',
      'Detail of miniature festival stage with working miniature strobes and LED panels',
      'Night festival audience gathered around the one-meter glowing installation',
      'Miniature dancefloor bathed in laser beams and haze during festival operation'
    ],
    coverAlt: 'Microrave miniature rave installation on a one-meter circular stage'
  },
  {
    slug: 'insertion-loss',
    title: 'Insertion loss',
    type: 'Video art',
    year: 2023,
    role: 'Creative Producer',
    url: 'https://studio-shum.art/insertion-loss',
    videoId: 'zTcjKiPATbU',
    credit: 'SHUM',
    summary: 'A video art piece exploring emotional signal loss during human communication, screened in the US and Indonesia.',
    body: 'A video art piece exploring the inevitable degradation of emotional meaning when human feelings are translated into spoken language, borrowing its title from telecommunications engineering. I produced the visual narrative, combining archival montage, Kuleshov editing techniques, and synthetic imagery to build an unspoken communicative space. Screened at the UMW Media Wall in Virginia and galleries in Bali and Kansas City.',
    frameAlts: [
      'Video still with abstract visual codes and sensory textures',
      'Rhythmic montage sequence exploring communication beyond spoken words',
      'Synthetic audiovisual texture representing emotional signal attenuation',
      'Screening view of Insertion loss at media gallery exhibition'
    ],
    coverAlt: 'Insertion loss video art still showing conceptual human emotion transmission'
  },
  {
    slug: 'kirigami',
    title: 'Kirigami',
    type: 'Video art',
    year: 2023,
    role: 'Creative Producer',
    url: 'https://studio-shum.art/kirigami',
    videoId: 'GHEVjcgCb8M',
    credit: 'SHUM',
    summary: 'An AI-assisted dance film created in early 2023, winner of the Most Creative Award at the New Youth Dance Film Festival.',
    body: 'Our first AI-assisted video artwork, created in early 2023 at the dawn of modern generative diffusion tools. I produced the piece around a contemporary dancer’s choreography, using early Stable Diffusion pipelines to interpret bodily movement as evolving graphic textures. It received the Most Creative Award at the 2025 New Youth International Dance Film Festival in China and screened in Belgium and Beijing.',
    frameAlts: [
      'Contemporary dancer captured through early Stable Diffusion generative textures',
      'Fluid silhouette transitioning between human body and papercraft forms',
      'Dynamic choreographic frame with shifting geometric and organic layers',
      'Visual climax frame showing dancer breaking through paperfold structures'
    ],
    coverAlt: 'Kirigami AI dance film still showing contemporary movement and paperfold aesthetics'
  }
];

async function downloadBuffer(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)' }
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${url}`);
  const ab = await res.arrayBuffer();
  return Buffer.from(ab);
}

async function processAll() {
  if (!fs.existsSync(OUT_DIR)) {
    fs.mkdirSync(OUT_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  const finalWorks = [];

  for (const work of WORKS_METADATA) {
    const slug = work.slug;
    const projectDir = path.join(OUT_DIR, slug);
    if (!fs.existsSync(projectDir)) {
      fs.mkdirSync(projectDir, { recursive: true });
    }

    console.log(`\nProcessing work: ${work.title} (${slug})...`);
    const pickedItems = pickedPlan[slug];
    if (!pickedItems || pickedItems.length < 4) {
      throw new Error(`Insufficient media picked for ${slug}`);
    }

    // 1. Process 4 frames
    const frames = [];
    for (let i = 0; i < 4; i++) {
      const item = pickedItems[i];
      const frameFilename = `frame-0${i + 1}.webp`;
      const framePath = path.join(projectDir, frameFilename);

      console.log(`  Downloading frame ${i + 1}: ${item.name}...`);
      const buf = await downloadBuffer(item.url);
      
      // Resize to max 1600 width, keep aspect ratio, convert to webp q82
      await sharp(buf)
        .resize(1600, null, { withoutEnlargement: true })
        .webp({ quality: 82 })
        .toFile(framePath);

      const meta = await sharp(framePath).metadata();
      frames.push({
        src: `/images/art/shum/${slug}/${frameFilename}`,
        width: meta.width,
        height: meta.height,
        alt: work.frameAlts[i]
      });
    }

    // 2. Process cover (900x506, 16:9, cropped) from Frame 1
    const coverPath = path.join(projectDir, 'cover.webp');
    console.log(`  Generating 16:9 cover for ${slug}...`);
    const coverSourceBuf = await downloadBuffer(pickedItems[0].url);
    await sharp(coverSourceBuf)
      .resize(900, 506, { fit: 'cover', position: 'center' })
      .webp({ quality: 82 })
      .toFile(coverPath);
    const coverMeta = await sharp(coverPath).metadata();
    const cover = {
      src: `/images/art/shum/${slug}/cover.webp`,
      width: coverMeta.width,
      height: coverMeta.height,
      alt: work.coverAlt
    };

    // 3. Process video poster if videoId exists
    let videoPoster = null;
    if (work.videoId) {
      const videoPosterPath = path.join(projectDir, 'video-poster.webp');
      console.log(`  Generating video poster for YouTube ID ${work.videoId}...`);
      let ytBuf;
      try {
        ytBuf = await downloadBuffer(`https://img.youtube.com/vi/${work.videoId}/maxresdefault.jpg`);
      } catch {
        ytBuf = await downloadBuffer(`https://img.youtube.com/vi/${work.videoId}/hqdefault.jpg`);
      }
      await sharp(ytBuf)
        .resize(900, 506, { fit: 'cover', position: 'center' })
        .webp({ quality: 82 })
        .toFile(videoPosterPath);
      const vpMeta = await sharp(videoPosterPath).metadata();
      videoPoster = {
        src: `/images/art/shum/${slug}/video-poster.webp`,
        width: vpMeta.width,
        height: vpMeta.height,
        alt: `Video preview for ${work.title}`
      };
    }

    finalWorks.push({
      slug,
      title: work.title,
      type: work.type,
      year: work.year,
      role: work.role,
      url: work.url,
      videoId: work.videoId,
      videoPoster,
      cover,
      frames,
      credit: work.credit,
      summary: work.summary,
      body: work.body
    });
  }

  fs.writeFileSync(OUT_JSON, JSON.stringify(finalWorks, null, 2), 'utf-8');
  console.log(`\nSuccessfully saved ${finalWorks.length} works to ${OUT_JSON}!`);
}

processAll().catch(err => {
  console.error('Processing failed:', err);
  process.exit(1);
});
