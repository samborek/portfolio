---
updated: 2026-09-24
title: Hydration
short_title: Hydration
# Search result snippet, under about 155 characters so it is not cut off
meta_description: "New UI across every Hydration page, with a simpler approach and a stronger design system, so DeFi trading and lending feel consistent and clear."
layout: project
category: DeFi
year: 2024
order: 1000
cover: /images/work/hydration_laptop.webp
og_image: /images/work/hydration_laptop.jpg # JPG: some link previews still skip WebP
hero_image: /images/work/hydration_laptop.webp
mobile_first_slide: /images/work/hydration_laptop.webp
preview_extra:
  - /images/work/hydration_laptop.webp
# Water ripples on the laptop slide: off, because they drew the picture softer than the still.
# Remove the # to turn them back on (settings below).
# shader_effect: soft-ripple
# Hexo dev server applies these after save/refresh; static /public output needs `npm run build`.
shader_settings:
  # Overall image displacement strength. Higher = more watery/smeared image movement.
  distortion: 4.72
  # Amount of bright cursor sheen and ripple highlight. 0 disables extra light.
  light: 0.72
  # Global animation clock speed for the shader.
  speed: 0.28
  # How fast ripple rings expand away from cursor/touch points.
  ripple_speed: 1.28
  # How long ripple energy stays visible before fading.
  ripple_fade: 1.28
  # Trail length behind cursor movement. Higher = longer falloff tail.
  tail: 2.42
  # How many ripple samples are laid down along cursor movement. Higher = denser/longer mouse trail.
  trail_density: 0.5
  # How much cursor/ripple motion can deform the image mask edge.
  edge: 3.56
  # Mouse-follow smoothing. Higher = slower, more delayed follow.
  cursor_lag: 1.12
  # Cursor influence radius. Higher = wider distortion area around pointer.
  cursor_area: 0.10
  # Cursor falloff steepness. Higher = tighter/faster fade from pointer.
  cursor_falloff: 5.6
  # Ripple spatial width. Higher = broader rings and wake.
  ripple_area: 0.2
  # Ripple overlap smoothing. Higher = less stagger/stacking, but softer detail.
  ripple_smoothing: 0.7
  # RGB channel split near active distortion. Higher = stronger chromatic fringe.
  chromatic_aberration: 0.23
# Phones: the product screens are zoomed squares you can drag around (desktop unchanged).
mobile_drag: true
# Home slider: the text under it follows the active slide. Slides with a `note` show that note,
# the others show the intro below the front matter. `home_caption: { title, text }` overrides one slide on home only.
carousel:
  # Laptop in the pool, a plain still. Opens the main slider with "Hydration" and the intro under it. shader: the slide that gets the water ripples when shader_effect (above) is on.
  - light: /images/work/hydration_laptop.webp
    shader: true
    image_scale: 1 # no 5% zoom, so the top edge of the laptop stays in the picture
    home_only: true
  # Cans and icons follow, on the right. The last slide of this list shows on the left of the first one.
  # 3D cans, drawn live by js/cans.js (no video): they follow the pointer, and a click on the project page brings the next flavours.
  # The still shows first. Shape and light come from the YesWeCan renderer; bake scripts: HydrationProjects/portfolio-caps/live/cans.
  # page_order: place at the top of the project page. The slides without it follow in list order.
  - light: /images/work/hydration_8_cans_still.webp
    still_mobile: /images/work/hydration_8_cans_still_mobile.webp
    # Phones on the main page: the slide is square, so the cans stand closer together
    still_square: /images/work/hydration_8_cans_still_square.webp
    live: cans
    live_images: /images/work/hydration_8_cans_labels
    page_order: 1
    # Shown above the slide on the project page only.
    note:
      title: "3D can renderer"
      # Large text: why the renderer exists, then who built it and what it does. One highlight, so it stands out.
      text: "Hydration’s cans used to come from a 3D studio. The work was great, but marketing needed lower costs and faster iterations. So <strong>I&nbsp;built my own 3D renderer</strong> in Three.js: drop in a new label, pick an angle and export campaign-ready cans."
  - light: /images/work/hydration_7_icons.svg
    dark: /images/work/hydration_7_icons_dark.svg
    page_order: 3
    # Phones on the project page: square, with bigger icons. The home carousel keeps the wide one.
    mobile:
      light: /images/work/hydration_7_icons_mobile.svg
      dark: /images/work/hydration_7_icons_mobile_dark.svg
    # Shown above the slide on the project page only.
    note:
      title: "Custom 3D icons"
      text: "I first made the icons by hand in <strong>Figma and Blender</strong>. Later I built my own <strong>Blender skill</strong>: AI models each new icon in 3D and renders it there, instead of generating a flat image."
  # Wallet: right after the icons, in the main slider and on the project page
  - light: /images/work/hydration_5.webp
    dark: /images/work/hydration_5_dark.webp
    page_order: 4
    # Main page: headline and text under all the product screens. The first slide keeps "Hydration" and the intro.
    home_caption: &ui
      title: "UI & design system"
      text: "Created the UI and design system for the whole platform: all its pages, on desktop and mobile, built on one shared set of components and design tokens."
    aside: *ui # project page on big screens: the same text beside these screens
  # Staking dashboard: second product screen, after the wallet
  - light: /images/work/hydration_4.webp
    dark: /images/work/hydration_4_dark.webp
    home_caption: *ui
  # Mobile screens in Safari on black iPhones, light blue: pool and trade. Figma "Portfolio thing", section "Hydration iPhone". Sources: HydrationProjects/portfolio-hydration-phones
  - light: /images/work/hydration_11.webp
    dark: /images/work/hydration_11_dark.webp
    mobile: { light: /images/work/hydration_11_mobile.webp, dark: /images/work/hydration_11_mobile_dark.webp }
    home_caption: *ui
  # The other mobile screens, right after: strategies, open position, loops (only the first two in the square). They replace the flat hydration_looper_mobile pictures, which are still in source/images/work
  - light: /images/work/hydration_10.webp
    dark: /images/work/hydration_10_dark.webp
    mobile: { light: /images/work/hydration_10_mobile.webp, dark: /images/work/hydration_10_mobile_dark.webp }
    home_caption: *ui
  - light: /images/work/hydration_looper_strategies.webp
    dark: /images/work/hydration_looper_strategies_dark.webp
    home_caption: *ui
  - light: /images/work/hydration_looper_main.webp
    dark: /images/work/hydration_looper_main_dark.webp
    home_caption: *ui
  # Hidden: long and short position forms. Uncomment to bring the slide back.
  # - light: /images/work/hydration_looper_leverage.webp
  #   dark: /images/work/hydration_looper_leverage_dark.webp
  #   home_caption: *ui
  # Looper loop details (split across two cards) + open position detail with PnL chart.
  - light: /images/work/hydration_looper_details.webp
    dark: /images/work/hydration_looper_details_dark.webp
    home_caption: *ui
  - light: /images/work/hydration_2.webp
    dark: /images/work/hydration_2_dark.webp
    home_caption: *ui
  - light: /images/work/hydration_3.webp
    dark: /images/work/hydration_3_dark.webp
    home_caption: *ui
  # Landing page in a plain rounded frame: starts on the loading page (also the still picture), enters as on hydration.net, then scrolls (js/phone-ui.js, scene page). Sources: HydrationProjects/portfolio-hydration-landing
  - light: /images/work/hydration_12.webp
    dark: /images/work/hydration_12.webp
    mobile: { light: /images/work/hydration_12_mobile.webp, dark: /images/work/hydration_12_mobile.webp }
    ui: page
    image_scale: 1
    # Shown above the slide on the project page, and under both landing slides on the main page
    note: &landing
      title: "Landing page"
      text: "Designed the new hydration.net, from the first load to the footer."
  # Its other sections in two columns that drift past each other
  - light: /images/work/hydration_13.webp
    dark: /images/work/hydration_13.webp
    mobile: { light: /images/work/hydration_13_mobile.webp, dark: /images/work/hydration_13_mobile.webp }
    ui: columns
    image_scale: 1
    home_caption: *landing
  # Hidden: the still icons are now part of the moving ones below. Uncomment to bring the slide back.
  # - light: /images/work/hydration_6.jpg
  #   dark: /images/work/hydration_6_dark.jpg
  # Last in the main slider
  # The ten social posts as one picture (made by HydrationProjects/portfolio-social-slide/make.py).
  # home_only: the project page has the swipeable row of posts instead (social_strip below), with the same title and text.
  - light: /images/work/hydration_9_social.webp
    dark: /images/work/hydration_9_social_dark.webp
    mobile:
      light: /images/work/hydration_9_social_mobile.webp
      dark: /images/work/hydration_9_social_mobile_dark.webp
    home_only: true
    # Main page: the posts drift slowly up and down in columns, instead of the still picture above (index.ejs, .social-wall in style.css).
    # Each name is hydration_social_<name>_wall.webp (560 px copies). wide: desktop, square: phones. With reduced motion the columns stand still.
    social_wall:
      wide: [["01_spy", "08_gigahdx"], ["05_zec", "02_giga", "07_bil"], ["04_btc-juicer", "03_hype"], ["10_apyusd", "09_stablecoins", "06_eurc"]]
      square: [["05_zec", "08_gigahdx", "01_spy"], ["06_eurc", "02_giga", "07_bil", "10_apyusd"], ["03_hype", "04_btc-juicer", "09_stablecoins"]]
    home_caption:
      title: &wild_title "Cans for social media"
      # Who did what first (cans: me, posts: the social team), then where the cans ended up; <strong> marks the key words.
      text: &wild_text "I <strong>produced the cans</strong>, the social team gave them a life of their own: <strong>launch posts</strong>, <strong>group shots</strong>, <strong>videos</strong> and even <strong>AI&nbsp;scenes</strong> built from my renders."
# Social posts with the cans, from the Social Media file in Figma. Project page only.
social_strip:
  page_order: 2
  title: *wild_title
  text: *wild_text
  credit:
    role: Co-author
    name: Catarina
  items:
    - src: /images/work/hydration_social_01_spy.webp
      alt: "SPY post: lime can under the words Swap SPY"
    - src: /images/work/hydration_social_02_giga.webp
      alt: "Pink GIGA Hydration can under falling water at sunset"
    - src: /images/work/hydration_social_03_hype.webp
      alt: "HYPE post: black can on a mint background"
    - src: /images/work/hydration_social_04_btc-juicer.webp
      alt: "BTC Juicer post: Bitcoin can by the pool with blood oranges"
    - src: /images/work/hydration_social_05_zec.webp
      alt: "ZEC post: black and gold can on a mustard background"
    - src: /images/work/hydration_social_06_eurc.webp
      alt: "EURC post: blue can with splashing water"
    - src: /images/work/hydration_social_07_bil.webp
      alt: "BIL post: illustrated can on a pink background"
    - src: /images/work/hydration_social_08_gigahdx.webp
      alt: "Staking 2.0 post: black GIGAHDX can in a splash at sunset"
    - src: /images/work/hydration_social_09_stablecoins.webp
      alt: "Stablecoin post: cans on ice in a white cooler on sand"
    - src: /images/work/hydration_social_10_apyusd.webp
      alt: "apyUSD post: dark can on a red gradient"
carousel_object_fit: cover
disable_parallax: true
topbar_light: true
carousel_image_scale: 1.05
client: Hydration Protocol
role: "Lead Product Designer"
theme_hint: "Try Dark Mode"
intro: "Decentralized exchange & lending platform"
problem: "The existing interface felt fragmented and inconsistent, making complex DeFi operations confusing for users. The brand identity lacked cohesion, and the mobile experience was an afterthought."
solution: "Worked on bringing new UI across all pages, with a cleaner and simpler approach and a stronger design system underneath, so the product could feel more consistent without losing the complexity DeFi needs."
scope:
  - Design System
  - Design Tokens
  - UI/UX Design
  - Prototyping
  - QA
  - 3D Icons
credits:
  - role: Brand
    name: Properly Studio
  - role: Social graphics, co-author
    name: Catarina
when: 2024/25
website: https://app.hydration.net/
---

Complete redesign of former HydraDX interface after rebrand to Hydration. The project involved expanding the user experience in multiple areas, establishing a robust design tokens architecture, and delivering a native feeling mobile of experience.
