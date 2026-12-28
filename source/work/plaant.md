---
updated: 2026-06-27
title: Plaant
short_title: Plaant
layout: project
category: Lifestyle
year: 2022
order: 2
cover: /images/work/plaant_main.webp
og_image: /images/work/plaant_main.jpg # JPG: some link previews still skip WebP
hero_image: /images/work/plaant_main.webp
carousel:
  - light: /images/work/plaant_main.webp
    # Text beside the app slides, project page only. The empty home_caption keeps it off the main page.
    note:
      title: "App for phone & tablet"
      text: "I designed the app for <strong>phones and tablets</strong> as one system, with each layout made for its screen: the light schedule is a dial on the phone and a timeline on the tablet. Plants, water, temperature and humidity are <strong>visible at a glance</strong>. From there you can set the light and nutrients, follow the crop guide, save a timelapse or visit the store."
    home_caption: {}
  - /images/work/plaant_2.webp
  # App screens in 3D phones, rendered in Blender (HydrationProjects/portfolio-plaant/phones3d). Each of the eight app screens shows once:
  # 17 menu, home, shop. 18 light, guide. 20 timelapse, search, environment
  - light: /images/work/plaant_17.webp
    dark: /images/work/plaant_17.webp
    mobile: { light: /images/work/plaant_17_mobile.webp, dark: /images/work/plaant_17_mobile.webp }
    ui: front # moving app screens on top (js/phone-ui.js)
  - light: /images/work/plaant_18.webp
    dark: /images/work/plaant_18.webp
    mobile: { light: /images/work/plaant_18_mobile.webp, dark: /images/work/plaant_18_mobile.webp }
    ui: pair # moving app screens on top (js/phone-ui.js)
  - light: /images/work/plaant_20.webp
    dark: /images/work/plaant_20.webp
    mobile: { light: /images/work/plaant_20_mobile.webp, dark: /images/work/plaant_20_mobile.webp }
    ui: three # moving app screens on top (js/phone-ui.js)
  # Landing and shop pages, scrolling slowly. Figma "Portfolio thing", frame 1246:70953 and plaant_21_mobile
  - light: /images/work/plaant_21.webp
    dark: /images/work/plaant_21.webp
    mobile: { light: /images/work/plaant_21_mobile.webp, dark: /images/work/plaant_21_mobile.webp }
    image_scale: 1 # no 5% zoom, so the pages keep their edges
    ui: web # moving app screens on top (js/phone-ui.js)
    # Shown above this picture on the project page, and under this slide and the cards on the main page
    note: &web
      title: "Website & illustrations"
      text: "I designed the website <strong>alongside the product itself</strong>: landing page, shop, checkout, subscriptions, crop guide and blog. I&nbsp;also drew a full set of <strong>custom illustrations</strong>. They show how big Plaant is, what comes in the box, how to pair it with your phone, add water and pods, harvest, and restock with a subscription."
  # Illustration cards. Figma "Portfolio thing", frames plaant_9 and plaant_9_mobile
  - light: /images/work/plaant_9.webp
    dark: /images/work/plaant_9.webp
    mobile: { light: /images/work/plaant_9_mobile.webp, dark: /images/work/plaant_9_mobile.webp }
    home_caption: *web
  # plaant_14, 15, 16 and 19 are off: they repeated the same screens. Pictures are still here, the old list is in HydrationProjects/portfolio-plaant/before-no-repeats
  # plaant_4 to 8 and 10 to 13 (landing, shop, illustrations) are off for now: pictures and this list are in HydrationProjects/portfolio-plaant/parked-2026-12-26
carousel_image_scale: 1.05
client: Plaant
role: UI & UX Design
tech: Figma
intro: "Smart home hydroponics made simple"
problem: "Bringing nature indoors can be complex and intimidating for urban dwellers with limited space and no green thumb. Existing hydroponic solutions were often too industrial or overly complicated for a domestic setting."
solution: "Product experience and visual direction for a home hydroponics app, making plant care feel calmer, clearer, and less intimidating."
scope:
  - Brand Identity
  - App Design
  - UI/UX Design
  - Landing page
  - Illustrations
credits:
  - role: Brand
    name: Kamil Koziel
  - role: Desktop
    name: Krzysztof Krupa

---



Plaant aims to bridge the gap between urban living and nature. The goal was to create interface that feels simple, clean yet alive and modern. Project included cooperation with brand designer and full scalable UI for native mobile ap and web app.
