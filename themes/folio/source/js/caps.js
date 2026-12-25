// Five bottle caps drawn live in WebGL2: no video, no library.
// The original Spline cap is stored as one of its 20 identical flutes; its materials as small light maps
// baked from Spline. Source and bake scripts: HydrationProjects/portfolio-caps/live.
(() => {
  if (window.folioCaps || !window.folioLive3d) return; // live3d.js runs the slide
  window.folioCaps = true;
  const CAPS = [[0.7452,-0.6599,0.0966,0.3377,0.4982,0.7986,-0.5751,-0.5625,0.5941,840.64,140.41,172.95,-122.87,0.0,0.0],[0.7639,-0.6429,0.0559,0.3869,0.5257,0.7576,-0.5165,-0.5571,0.6503,1226.57,385.47,170.57,100.08,39.5,-53.0],[-0.1092,-0.8591,0.5001,-0.3115,0.5073,0.8035,-0.944,-0.068,-0.323,747.4,573.86,230.69,0.09,26.5,-4.0],[0.7515,-0.6575,0.0539,0.4128,0.5324,0.739,-0.5146,-0.5331,0.6716,1139.41,734.15,161.96,43.37,0.5,0.0],[0.02,-0.7241,0.6894,0.3442,0.6524,0.6752,-0.9387,0.2238,0.2623,849.46,982.8,36.99,-183.59,0.0,0.0]]; // each: rotation (9), centre x y, scale x y, light offset x y (in a 1920 x 1080 frame)
  const MESH = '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', SKY = 'BgkYBgkYBgkYBgkYBgkYBgkYBgkYBgkYBgkYBgkYBgkYBgkYBgkYBgkYBgkYBgkYBgkYBgkYBgkYBgkYBgkYBgkYBgkYBgkYBgkYBgkYBgkYBgkYBgkYBgkYBgkYBgkYBgkYBgkYBgkYBgkYBgkYBgkYBwoZBQsZBgwcBg0dBg0dBg8gBhAhBhEiBRIjBRMkBRUnBRYoBhcrBRktBRovBRsxBR40BB81BSE4BCI6BSQ+BCY/BChCBCpFBCxHBC5L', SOFT = 'hH+AhH+AhICAhICAhICAg3+Agn9/gn9/gX9/gH5/gH5+gH9/gH9/gH9/gICAgYCAgYGBgYGBgYGBgYGBgYGBgICAf39/f39/h4ODh4SDiISEiISEiISEiISEh4SEh4SEhoODhYKChIKCg4GBgoGBgYCAgYCAgYCAgICAgIB/gH9/gH9/gH9/gH9/gH9/f39/f4OBf4WCgIqEgI6GgI+GgI+GgI+GgI+GgI+GgI+GgI6GgI6GgI2FgIyFgIuEgImEgIiDgIaCgISCgIOBgIKAgIGAgIB/gH9/jIiOjYmPj4mQkIqRkIuRkIuQj4uOjYqLjImJioiGiIeEhoaChIWBg4SAgoN/goN/gYN/gYN/gYN/gYN/gYJ/gIF/f4B/f39/fHp9fHl9fHl9fXp9fnt+f3x/gX1/gn6Ag3+BhICChYGChoKDh4ODiIOEiYSEioWEi4aEjIaFjYeFjIeFioaDhoOCgoGAgYCAhH+AhH+AhICAhICAhICAg4CAg4CAgn9/gX9/gH9/gH9/gH9/gH9/gICAgICAgYCAgYGBgYGBgoGBgoKBgYGBgICAgICAf39/h4OCh4SDiISEiISEiIWEiIWEh4SEh4SEhoODhYKChIKCgoGBgoGAgYCAgYCAgYCAgICAgIB/gH9/gH9/gH9/gH9/f39/f39/f4WCgIiDgIyFgI6GgI+GgI+GgI+GgI+GgI+GgI+GgI6GgI6GgI2FgIyFgIuEgImEgIiDgIaCgISCgIOBgIKAgICAgIB/gH9/jIiNjYiPj4mQkIqRkIqRkIuQj4qOjoqMjImJioiGiIeEhoWChIWBg4SAgoN/goN/gYN/gYN/gYN/gYJ/gYJ+gIF+f4B+f39+fHl9fHl9fHl9fXp9fnt+f3x/gH2Agn6Ag3+BhICChYGChoKDh4ODiIOEiYSEioWEi4aEjIaFjYeFjYeFjIeEiYWDhYKBg4GAhH+AhICAhICAhICBhICBhICBg4CAgoCAgX+AgX9/gH9/gH9/gICAgICAgYGBgYGBgYGBgoGBgoKCgoKCgoKCgYGBgYGBgICAhoOCh4ODh4SEiISEiIWFiIWFiIWEh4SEhoODhYKChIKBgoGBgoCAgYCAgYCAgICAgICAgIB/gH9/gH9/gH9/f39/f39+f35+gIqEgIyFgI6GgI6GgI+GgI+GgI+GgI+GgI+GgI+GgI6GgI6GgI2FgIyFgIqEgImEgIeDgIaCgISCgIOBgIGAgICAgH9/gH9/i4eNjIiOjomQj4mRkIqRkIqRj4qPjoqMjImKioiHh4eEhYWChISBg4SAgoN/goN/gYN/gYN/gYJ/gYJ+gIF+gIF+f4B9f399e3h9e3l9fHl9fXp+fnt+f3x/gH2AgX6Agn+Bg4CChIGChYKDh4ODiISEiYSEioWEi4aEjIaFjIeFjYeFjYeFjIeEiYWDh4SCg39/hICAhICAhIGBhIGBhIGBg4GBg4CAgn9/gH5+f35+f35+gH9/gYCAgYGBgYGBgYGBgoKCgoKCgoKCgoKCgoKCgoKCgYGBhYOChoOCh4SDiISEiIWFiIWFiIWFiYSEiISEhoODhIGBgoCAgYCAgYCAgYCAgICAgICAgIB/gH9/gH9/f39/f39/f35+f35+gI2FgI2FgI6GgI6GgI6GgI6GgI6GgI6GgI6GgI6GgI6GgI6GgI2FgIyFgIqEgIiDgIaCgIWCgIOBgIKBgIGAgIB/gH9/gH5/i4aMjIeNjoiQj4mRkIqSkIqRkIqQj4qOjoqKi4mGh4eDhIWBg4SAgoOAgoN/goN/gYN/gYN/gYJ+gIJ+gIF+f4B9fn99fn98e3h9e3l9fHp9fXp+fnt+f3x/f32AgH2AgX6Bgn+BhICChYGDhoKDh4OEiISEiYWEioaEi4aEjIeEjYeFjYeEjYeEjIeEi4aDg39/g4CAhICAhIGBhIGBhIGBhICBg3+AgX5+f319fn19fn19gH9/gYGBgYGBgYGBgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKChYOBhYOChoSDh4SEh4SEiISEioWFioWGiIWFhYODgoGBgICAgICAgICAgICAgIB/gH9/gH9/gH9/f39/f39/f35+f35+fn5+gI2FgI2FgI2FgI2GgI6GgI6GgI6GgI6GgI6GgI+GgY+GgY+GgY+GgY2FgYuEgIeDgISCgIOBgIKBgIGAgICAgH9/gH5/gH5/ioaLi4aNjYePj4iRj4mRkIqSkYuTkoyRkIyLi4qFhoaBg4R/goN/goN/goN/goN/gYN/gYJ/gIJ+gIF+f4B9fn99fX98fX57e3l9e3l9fHp+fXp+fXt+fXt+fXt+fnt/gX2Ag36BhICChoGDh4KDiISEiYSEiYWEioaEi4aEjIeEjIeEjYeEjYeEjYeEjIaEg39/g3+AhICAhIGBhICBhYCBhYGBhICBgn+AgH9/f39/gICAgYGBgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKChIKBhYOChoSDhoSDhoODh4ODioWFioeHh4aGhIODgYGBgICAgICAgICAgICAgICAgH9/gH9/gH9/f39/f39+f35+fn5+fn5+gIyFgI2FgI2FgI2FgI2FgI2FgI2FgI6GgI+GgJCHgJCHgJCHgJCHgI+GgI2GgImEgIWCgIGAgICAgICAgICAgH9/gH5/gH5/iYWKioaMjIeOjYePjYiPj4qSkouWk4yUkYuNiomFhIWAgYJ+gIJ+gYN+goN/goN/gYN/gYJ/gIF+f4B9foB9fX98fX57fH17e3l9e3p+fHp+fHt+fXt+e3p9e3h8f3t+hH+BhoGChoKDiIOEiYSEi4WEi4aEioaEioaEioaEi4aEjIeEjIeEjIeEjIaEjIaDgn9/gn9/g4CAg4CAhICAhYCBhoKDhYODg4KCgYGBgYGBgYKCgoODg4ODg4ODgoKCgYKCgoKBgoKCgoKCgoKCgoKCg4KCg4KChIKAhIOBhYOChYOChYKBh4SDioeHi4mJiIeHhISEgYKBgIGAgIGAgIGBgYGBgICAgH9/f39/f39/f35+f35+fn5+fn59fn19gIyFgIyFgIyFgIyFgIyFgI2FgI2FgI6GgY+HgJCHgJCGgI+GgI6GgI+GgI6GgIyFgIeDgIKBf39/gH5/gH5/gH5/gH5/gH1+iISJiYWLi4aMioWLiYaKj4mTlIyZlYyWkYuOioiGg4SBgIF+gIF+gYN/g4V/goSAgYN/gIF+f4F+f4B9fn98fX57fH17e3x6e3p9e3p+fHp+fHt+fHt/fHp+fXp+f32AgH+BgX+CgoGChIKDh4SEioaFjIeFjYeFjIeFi4aEioaEi4aEi4aEi4aEi4WDi4WDgX5+gn9/gn9/gn9/g39/hoKDiIaGh4aGhYSEgoKCgYGBgYKCgYKCgoKDgoKCgoKCgYGBgYGBgoKCgoKCg4KCg4ODg4ODg4ODg4KAg4KAhIKBgoGAg4GAh4WEjIqKjIuLiIeHhISDgYKBgIJ/gIF/gYGAgYGAgICAf39/f39/f35+fn5+fn5+fn5+fX19fX19f4uEgIuEgIuFgIuFgIyFgIyFgI2GgI6GgI6GgI6GgYyFgYmEgYiDgYmEgIuFgIuFgImEgIOCf39/f31+gH1+gH5/gH1+gH1+h4OIiISJiISJhoOFiYWKkoqXloydloyYkouQioiHg4SBgIF/gIF/goSAhIaBg4WAgYJ/f4B+fn99fn98fX58fH17e3x6e3x6e3p+e3p+fHt+fHt+fHx/fHt+enp9enp+e3x/fX6Bf3+CgYGCg4KDhYSEiIWEi4eFjoiFjYeEi4aEioWEioWEioWDioSDiYSDgH5+gX5+gH5+gH19g3+AiIWFiYiIiIeHhYWFgoKCgIGBgIGBgYGBgYKCgYKCgYGBgYGBgYGBgoKCg4KCg4ODhIODhIODhIODgoF/g4KAg4KAgYF+goF/h4WFjIqKi4qKh4aGg4OCgYGAgIB+gYB/gYGAgYGAgICAf39/f39/fn5+fn5+fn19fn19fX19fXx8f4qEf4qEgIqEgIuEgIuEgIyFgI2FgI2FgIyFgYmEgYaCgoOBgoKBgYOBgYaDgIiEf4eDf4OBf4CAf31+gH1+gH1+gH1+gH1+hoKGh4OHhYKEg4GBi4WNlIqclYuelYuZkoqQiYaHhISCgoOBgoOBg4OBg4WBg4SAgIJ+fn98fX57fX57fH17e3x6ent6ent5e3t+e3t+fHt+fHx/fXx/fHx+enp9eHp9enx/fX6Bf4CBgICBgYGCg4KChIODh4WEi4eFjoiFjIeEioWDiYSDiISDiIODiIOCf319f319f319f3x8gn+Ah4aGiIeHhoaGg4SEgYKCgIGBgYKCgoKCgoKCgYKCgYCBgYCAgYGBgoKCg4OCg4ODhISEhYSEhYSEgYF+goF/goF/gIB9gYB+hoSDiYiIiIiIhYSEgoKBgYB+gIB+gYF/gYKAgYGAgICBgH+Af35/fn5+fn5+fX19fX18fXx8fHx8f4mEf4mEf4qEf4qEgIuEgIyFgIyFgIuEgYiDgYWCgoKAgYGAgoCAgoCAgYKBgIWCf4WCf4OBf4GAf31+gHx+gHx+gHx+gHx+hYKFhYKFg4CBg4CBjIWPk4mckombk4qWkIiOiIWGhISChIWChoWEhYSDg4OCgoOAgIF+fH17e3x5e3x6e3x6e3x6ent5eXp5fHx+fHx+fHx/fX1/fX1/fX1/fHx+e3x+fH6Af3+BgICBgYCAgYCAgoGBg4KChIODh4WDi4eEjYeEiYSDh4OCh4OChoKChoGCfnx9fnx9fXt7fXp6f31+hIODhISEg4SEgoKDgYGBgYKCgoODgoSEgoODgYGBgICAgH9/gYGBg4ODhISDhIODhYSEhYWFhYWFgYB9gYB+gYB+f398gH97g4KAhYSEhISEgoOCgYGAgIB+gIB9gYF+gYJ/gYGAgX+BgX6Bf36Afn5+fX19fHx7e3t6fHx7fHx7f4iDf4iDf4iDf4mDf4qEgIuEgIqEgIiDgYSCgYKBgYF/gYF/gYB/gYCAgICAgIGAf4KAf4KBf4GBf31+gHt+gHx+gHx+gHx+hIGDg4GCgX9/gX9+ioOLkYeZkYiYkImSjomMiIaGg4OChYSDiYaGioaHhoSEgoKBf4B+fH17ent5ent5ent5ent5eXp4eXp4fXx+fX1/fX1/fn5/fn6Af3+Af3+Af4CAgIGBgYGCgYGBgYGAgYCAgYCAgoGAg4KBhIODiIWEjIaEiYOChYGBhIGChICBhICBfXx8fXx8fXt7fHp6fXt7gH9/gICAgIGBgIGBgICAgYGBgYKCgoKDgYKCgYCAgH9/gX9/goGBhYWFhoaGg4OChYSFhoaGhoaGgIB9gIB9gIB9gH97f396gIB9gYGAgYKCgIGBf39/f39+f399gIB+gH+AgH6BgX6BgH6Af35/fn5+fX18enl4eHh2e3p5fHt7foeCfoeCf4eCf4iCf4mDgIqEgImEgYWCgYOBgYKAgYF/gIF+gIB+gH9+gH9/f35/f39/f3+Af35/f3x+gHt9gHt+gHx+gHx+goCBgoCAf359gH56hoGEjoWTjoaUi4aNiYeHhoWDgoKBg4KCiYWGjoiKioeHg4KCf39+fHx7eXp5eHl4eXp4eXp4eXp4eHp4fX1/fn5/fn5/f3+Af3+AgICAgYGBgoKBhISChYWDhYSChIOBg4KAgoGAgoGAgoKBg4KChIODiIWEiIKCgn6AgX6Agn6BgX6AfXx8fXx8fXx8fHt8fXx8fX19fX19fX5+fn5+f39+gH9/gH+AgICAgICAgICAgH9/gX9/goKCiIiIiomJgoGBhISEh4eHh4eHf398f399f399f398fn57fn58fn9+f4B/fn9/fX5+fX19fX59fn5+f35/f32AgH2Af35/fn5/fn5+fH18eXl3eHd2e3p5e3t7foWCfoWCfoWCfoaBfoeCf4iDgIeDgISBgYKBgYGAgYB/gIB+gH9+f319f3x9f3t+f3x+f3x+f3t+gHp9gHp9gHt9gHt9gHt9gX9/gYB/gH99gH96gH98hYCGiIKLhIKHgoKCf4B/fn99gH9/hYODioaHiIWFgoGAfn59fHx7eXp5eHl3eHh2eHl3eHp4eHl3fn5/f35/f39/gICAgICAgYCAgH+AgX9/h4WCiomEiYiEh4eDhYWChIOBg4KBgoKCgoKCgoKChYKDhICCfHl+fnt/f3yAf3yAfHx8fHx8e3x8enx8e3x8e3t7ent7ent7e3x8fHx8fn19f319gH5+gH9/gH9/gH9/gYCAhYWFjo6Pjo6PgoKBhISEiIeIiIeIf398f398f399fn99fn58fX57fX59fX5+fX5+fH59e318fH18fH19fX19fX1+fn1+fX5+fX5+fn5+fX19e3t7enp6e3t7fHt7fYSBfoSBfoOBfYOAfISBfoaCf4aCgISBgIGAgICAgH9/gH1+gHx+f3p9f3l8f3l9f3l9f3p+gHp9gHp9f3p9f3p9f3t9f3t9f399gH99f399fX56enx3fH16gH+Bfn+Be319eHp5d3l4eXp5fX19gYCAgIB/fn59fHx8e3x7eXp5d3l2d3h1eHl3eHp3eHl3f35/f39/gH9/gICAgYGAgYGAgH9/fnx9hIKAi4mCjYyEjIuEiYiDh4aDhISCgoKCgIGBf3+BgH+CfnuBdnV9enh+fHp/fHp/fHx8fHx8e3x8e319fX19enp6eHl5eHl5eHp5eXp6e3t7fXx8fn19f319f35+gH9/goKCiYqKlJSWkZGUhYWGhoaGiIiIiIiIfn58fn58fn58fn58fn58fX57fX18fX19fX5+fH19e319e318fH18fH19fH19fX19fX5+fX5+fX5+fX19fHx9fHx8fHx8fHx7fYKAfYKAfYGAfYB/e4B/fIKAf4OBf4KAf4B/f39/f31+f3t9f3p9f3h8f3d8f3h9gHp9gHp+gHp9gHp9f3p9f3p9f3p9f3p9fn58fn58fn58e355en12en14e317en19d3p6cnZ1cHRzcXVzdXd2eHp5ent6ent6ent6ent6eXt5d3l2d3l1eHl3eHp3eHl2f39/f39/gIB/gIB/gYGAgYGAgYF/gH9/gYGAhoaBioqCjIyDi4qDiIeDhISCgYKBfoCAfH1/ent/eHd/c3N8eHd9enh+enh9fHx8fHx8fHx8fn19fnx8enp5eHl4d3h4d3h4d3h4eHl5ent6fHx8fX19fn5+gICAhIWFi4yNkJGTi4uNhYWGh4aHiIeIiIeIfn58fn58fn58fn58fn58fX58fX58fX18fX19fH19fH19e318fH19fH19fH59fX59fX5+fX5+fX59fX19fX19fX19fHx8fHx8fYB/fYB/fYB/fX5+fHx+fH5+fn9/f39/f35/f3x+f3t9f3l8f3h8f3d8f3h9gHp+gHt+gHt+f3p9f3p8f3p9f3p9f3p9f3p9fX57fX57fX57fH57fH56e357en15eHx6dXp4cXZ0bnNxbnNxcHVzc3d1dXh2d3l4eHp5eXp6eHp4d3p1d3l1eHp3eHp3eHp2f39/f39/gIB/gIB/gIB/gIF/gIF/gYKAgYOBgoWCg4WBhIV/hYV/g4N/gYJ/f4GAfX+AeXt9dXd6dHR6c3N6d3Z8eHd8d3Z8fHx8fHt7fHt7fXt7fXt7enl5eXl5d3h4dnh4dnh3d3h4eHl5ent6e3x8fH19f4B/goODhYaGhYWGhIKDhYOEhoWGh4aHh4aHfn57fn58fX58fX58fX58fX58fX58fX18fX18fH18fH18e318fH19fH59fH59fX59fX59fX59fX19fX19fX19fX19fX19fH18fX5+fX5+fX5+fX1+fXt9fXp8fXt9fnt9f3t9f3p9f3l8f3d8f3d8f3d8f3l9gHx+gHx+gHt+f3l8fnl7f3l8f3p9f3p9f3p9fH56fH56fH56fH57e357e357en15eX15dnt3cnd0bnRybnNycHVzc3Z1dHd2dnh3eHl5eHp5d3p3d3p1eHp2eHp3eHp3eHp2f39+f39+f39+f39+f39+f39+f4B+gIF/gIJ/foF/f4GAf4B+fX57ent4ent5e359fH6Ad3l8c3R4cnJ4c3N5dnZ7dnZ7dnV7fHt7fHt7e3t7e3p6e3p6fHp6e3p6eHl5dnh4dnh3dnd3dnh3eHl4eXp6ent7e3x8fH19fn19f3x9g39/hYKDhYSFhoSFhoSFfX58fX58fX58fX58fX58fX58fX18fX18fX18fH17fH17fH18fH18fH18fX58fX59fX59fX59fn5+fn59fX19fX19fX19fX19fH1+fX1+fX1+fXx9fXt8fHl8fXl8fnl8fnl8fnh8fnd7fnZ7fnZ7fnd8f3l9f3t+f3t+f3p9fnl8fnl8fnp8f3p9f3p9f3p9e356e356e316e316e316en16en16en16eHt4c3h1cHVzb3VzcnZ1dXh3dnh3d3l4eHp5eHt5eXt4eHt3eHt3eHp4eHp3eHp3fn5+fn5+fn5+fX59fX59fX59fX59fX59ent7d3h5eHl6enp6d3d2dXVzdXZ1d3l5eXt8dXZ6cHF3cHF3c3R5dXV6dHR6dHR6fHt7fHt7e3t6e3p6enp6e3p6e3p6eXp5eHl5eHl5dnh4d3h3eHh4eXl4eXl5enp6e3p6fXp5f3p6gn5/g4GChIKDhIKDhYKDfX58fX58fX58fX58fX18fX18fX18fH18fH18fH17fH17fH18fH18fH18fH18fX59fn59fn99fn9+fn5+fX59fX59fX19fX19fHx9fHt9fXt9fXt9fXt8fHp7fXh7fXd7fXh7fnd7fXd7fnZ7fnV7fXZ7fnh8f3p9f3l8f3l8f3p9f3p9f3p9f3p9f3p8f3p8e356e356e316en16en16enx5eXx5eXx5eHt3dnl2dHh2c3d1dXh2eHp5eXp6eXt6enx6fH18fX59enx6eXt5eXt4eXt4eHt3fX5+fX19fH19fH18fHx8e3x8e3x8eXp7dXZ5c3N3dXZ4dnZ3cnNzcnJzdHR1dXZ3eHl6dnZ6cXF3cnJ4dHV5dHR6c3R5c3N5fHt7fHt7e3p6e3p6enp6enp5enp5enp6e3p6enp6eHl5eXl5fHl5e3l5fHp5fHp6fHp6fnp6gHt7gX5+gX+AgoCAg4CBg4CBfX58fX58fX58fX18fX18fX18fX18fH18fH18fH18fH17fH17fH17fH17fH17fX58fn59fX59fX59fX59fX59fX59fX59fX19fHt8fHp8fXp8fXp8fXp8fXl8fXh7fHZ7fXZ7fXZ7fHV6fXV6fXV6fHR6fnd8f3l9fnl8f3l8f3l9f3p9f3l9f3l8f3l8f3l8e356e316e316en16eXx5eXx5eHt4eHt4eHp2dnl2dXh2dHd1d3h3eHl5ent7e3x8e3x8fX5+fX5+e3x7ent5eXt5eXt4eXt4fX19fHx8e3t8ent7ent7eXp7eXp6eHl6dnZ5dHV3dXZ4c3R1cXJyc3R1dXZ2dnd4ent6eHh6dHR4dHV5dHV5dHR5c3N5cnN4fHt7fHt6e3p6e3p6enp6enp5eXl5enl5enp6enp6eXp6e3p6fnp6e3p5fHp6fHt6fHt7fXt7f3x8f319gH5+gX5+gn5/gn9/fX58fX58fX18fX18fX18fX18fH18fH18fH18fH18fH18fH18fH18fH18fH18fX18fX59fX59fX59fX59fX59fX59fX59fX59fHp8fHp8fHl8fXl8fXl8fXl8fXh7fXd7fXZ7fXZ7fHV6fXV7fXV7fXV6fXZ7fnh8fnl8f3l8f3l9f3l9f3l8f3l8fnl8fnl8e356e316en16en15eXx5eHt4eHt4d3p3dnl2dXh1dHd1dHd1dnd2dnd3eHl5ent6ent7e3x7e3x7enx6enx6enx6enx5enx5fX19e3x8eXp7eXl6eHl6eHl6d3h5d3h5dnd5dnZ4dXZ3dHV1c3R0dHV2dXZ3d3d4eXp5eHh5dnZ5dXZ5dHV5dHR4c3N4cnJ4fHt7fHp6e3p6e3p6enp6enp5eXl5eXl5eXl5eXl5eXp5e3p5e3p6e3p5e3p6fHp6fHt6fXt7fnx7fnx8f3x8gHx9gX19gX19fn59fX59fX18fX18fX18fH18fH18fH18fH18fH18fH18fH18fH18fH18fH18fX18fX59fX59fX59fn59fn59fn59fn59fn59fHl8fHl8fHl7fXh7fXh7fXh7fXd7fXd7fXd7fXZ7fXZ7fXZ7fXZ7fXZ7fnd7fnh8fnh8fnl8fnl8f3l8fnl8fnl8fnl8fnl8e316e316en16enx5eXx5eHt4d3p3d3p3dnl2dXh2dXh1dXd2dnh2dnd3d3h4eHp5eXt6ent6enx7enx7e3x7e3x7e3x6e3x6fX1+fHx9eXl7d3h6d3d5dnd5dnd5dnd4dnZ4dXZ3dXZ3dHV2dHV2dXZ2dXZ3dnd3d3h4dnd5dnd5dXZ5dXV5dHR4c3N4cnJ3fHt7fHp6e3p6e3p6enp6enp6enp5eXp5eXp5enl5enl5enp5e3p5e3p5e3p6fHp6fHp6fHt6fXt7fnt7fnt7f3t7gHx8gHx8f39+fn5+fX59fX18fX18fH18fH18fH17fH17fH17fH17fH18fH18fH18fH18fX18fX58fX59fX59fn59fn59fn59fn5+fn5+fHl7fHh7fHh7fXh7fXh7fXd7fXd7fXd7fXZ7fXZ7fXZ7fXZ7fXZ7fXZ7fnd7fnd8fnh8fnh8fnl8fnl8fnl8fnl8fnl8fnl8e317en16en16eXx5eXt4eHt4d3p3dnl3dnl2dXh2dXh2dXh2dnh3d3h4d3l4eHp5eXp6ent6enx7e3x7e3x7e317e317e317fn5+fH19eXp7dnd5dXZ5dXZ4dXZ4dXV4dXV3dXV3dHV2dHV2dHV2dXZ2dXZ3dnd3dnd4dnd4dnd5dnZ5dXV4dHR4c3N4cnJ3fHt7fHp6e3p6e3p6enp6enp6enp6enp5enp5enp5enp5enp5e3p5e3p5e3p6fHp6fHp6fHp6fXp6fXp6fnt6f3t7f3t7gHt7f39+f39+fn59fX18fX18fH18fH17fH17fH17fH17fH17fH17fH18fH18fH18fX18fX58fX59fX59fn59fn59fn59fn5+fn5+fHh7fHh7fHh7fXd7fXd7fXd7fXd7fXZ7fXZ7fXZ7fXZ7fXZ7fXZ7fXZ7fXZ7fnd8fnd8fnh8fnh8fnl8fnl8fnl8fnl8fnl8e317e316en15eXx5eXt4eHt4d3p3dnl2dnl2dXh2dXh2dnh3dnh3d3l4eHl4eHp5eXp6ent6enx7e3x8e318fH18fH18fH18fn5/fX1+enp7dnd5dXZ4dXV4dHV3dHV3dHV3dHV2dHV2dHV2dHV2dXV2dXZ2dnd3dnd4dnd4dnd4dnZ5dXV4dHR4c3N4cnJ3';
  const NEAR = [-60, 40, 150, 90, -20]; // how far in front of the middle each cap floats: near ones shift more
  // Floating: seconds per rise and fall, and where in it each cap begins, so no two move together
  const FLOAT = [[7.4, 0], [8.3, 2.2], [9.2, 4.1], [7.9, 5.3], [8.8, 1.2]];
  const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

  const VS = `#version 300 es
in vec3 p,n;in float o;uniform mat3 R;uniform vec4 P;uniform vec2 S,F;out vec3 N,q;out vec2 e;out float O;
void main(){N=R*n;q=p;O=o;vec3 v=R*p;e=v.xy;vec2 a=P.xy+vec2(S.x*v.x+S.y*v.y,S.y*v.x-S.x*v.y);
gl_Position=vec4((a-vec2(960,540))*F*vec2(1,-1),-v.z*.4,1);}`;
  const FS = `#version 300 es
precision highp float;in vec3 N,q;in vec2 e;in float O;uniform mat3 R;uniform vec2 L,W;uniform float I;uniform sampler2D A,B,C,D;out vec4 c;
vec3 tile(sampler2D s,vec2 u){u=clamp(u,.01,.99);return texture(s,vec2((I*204.+u.x*200.)/1016.,u.y)).rgb;}
float h(vec2 u){return texture(D,u).r;}
void main(){vec2 u=q.xz*mat2(.55,.41,-.41,.55)+q.y*.35;float d=.0025;
vec3 b=vec3(h(u+vec2(d,0))-h(u-vec2(d,0)),0,h(u+vec2(0,d))-h(u-vec2(0,d)));
vec3 n=normalize(normalize(N)-R*b*.26);
vec3 m=tile(B,n.xy*.492+.5);m*=1.+W.y*(1.-W.x);
vec4 l=texture(A,q.xz/1.72+.5)*step(.99,O)*step(.1,q.y)*step(length(q.xz),.84);
m=m*(1.-l.a)+l.rgb;
vec2 j=clamp(.5+(e*vec2(474.3,-474.3)+L)/1200.,0.,1.)*24.-.5,i=floor(j),f=j-i;f=f*f*(3.-2.*f);j=clamp(i+f+.5,.5,23.5);
m+=(texture(C,vec2(I*24.+j.x,j.y)/vec2(120,24)).rgb-.502)*2.*W.x;
c=vec4(clamp(m,0.,1.),1);}`;
  const SKY_VS = `#version 300 es
uniform vec4 Q;uniform vec2 F;out vec2 u;void main(){u=vec2(gl_VertexID&1,gl_VertexID>>1);gl_Position=vec4((Q.xy+u*Q.zw-vec2(960,540))*F*vec2(1,-1),0,1);}`;
  const SKY_FS = `#version 300 es
precision highp float;in vec2 u;uniform sampler2D A;uniform float T;out vec4 c;
void main(){if(T>.5){c=vec4(.886,.894,.871,1)*texture(A,u).r;return;}
float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);c=vec4(texture(A,vec2(.5,(u.y*63.+.5)/64.)).rgb+(g-.5)/255.,1);}`;

  // One stored flute, turned 20 times
  const mesh = () => {
    const g = new Int16Array(bytes(MESH).buffer), M = 16, K = 54, T = M * 20;
    const P = new Float32Array(T * K * 7), I = new Uint16Array(T * (K - 1) * 6);
    const at = (j, k) => {
      const a = j / T * Math.PI * 2, i = ((j % M + M) % M * K + k) * 2, r = g[i] / 32e3;
      return [r * Math.cos(a), g[i + 1] / 32e3 - .23, r * Math.sin(a)];
    };
    let n = 0;
    for (let j = 0; j < T; j++) for (let k = 0; k < K; k++) {
      const a = at(j - 1, k), b = at(j + 1, k), c = at(j, Math.max(k - 1, 0)), d = at(j, Math.min(k + 1, K - 1));
      const u = b.map((v, i) => v - a[i]), w = d.map((v, i) => v - c[i]);
      const normal = k && k < K - 1
        ? [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]] : [0, k ? -1 : 1, 0];
      const s = Math.hypot(...normal) || 1;
      P.set([...at(j, k), ...normal.map(v => v / s), k < 30 ? 1 : 0], (j * K + k) * 7);
      if (k < K - 1) { const x = j * K + k, y = (j + 1) % T * K + k; I.set([x, y, x + 1, y, y + 1, x + 1], n); n += 6; }
    }
    return [P, I];
  };

  // 3x3 matrices, column by column
  const mul = (a, b) => b.map((_, i) => { const c = i - i % 3, r = i % 3; return a[r] * b[c] + a[3 + r] * b[c + 1] + a[6 + r] * b[c + 2]; });
  const turn = (x, y, t) => { const c = Math.cos(t), s = Math.sin(t), k = 1 - c; return [k * x * x + c, k * x * y, -s * y, k * x * y, k * y * y + c, s * x, s * y, -s * x, c]; };
  const soft = u => u * u * (3 - 2 * u);

  let gl, sky, cap, sheet;
  const build = (image, canvas) => {
    gl = canvas.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'low-power' });
    if (!gl) return null;
    const program = (vs, fs) => {
      const p = gl.createProgram();
      [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([type, code]) => {
        const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); gl.attachShader(p, s);
      });
      ['p', 'n', 'o'].forEach((name, i) => gl.bindAttribLocation(p, i, name));
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'caps: shader');
      const u = {};
      for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const { name } = gl.getActiveUniform(p, i); u[name] = gl.getUniformLocation(p, name); }
      return { p, u };
    };
    sky = program(SKY_VS, SKY_FS); cap = program(VS, FS);
    const [P, I] = mesh();
    cap.vao = gl.createVertexArray(); cap.count = I.length; sky.vao = gl.createVertexArray();
    gl.bindVertexArray(cap.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, P, gl.STATIC_DRAW);
    [[3, 0], [3, 12], [1, 24]].forEach(([size, at], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, size, gl.FLOAT, false, 28, at); });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW);
    const k = image.width / 3072, sharp = gl.getExtension('EXT_texture_filter_anisotropic');
    const texture = (source, mips, repeat) => {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      if (source.data) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, source.w, source.h, 0, gl.RGB, gl.UNSIGNED_BYTE, source.data);
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(w => gl.texParameteri(gl.TEXTURE_2D, w, repeat ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE));
      if (mips) { gl.generateMipmap(gl.TEXTURE_2D); if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8); }
      return t;
    };
    const cut = (x, y, w, h, mips, repeat) => {
      const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
      c.getContext('2d').drawImage(image, x * k, y * k, w * k, h * k, 0, 0, c.width, c.height);
      return texture(c, mips, repeat);
    };
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    sheet = {
      labels: CAPS.map((_, i) => cut(i % 3 * 1024, i > 2 ? 1024 : 0, 1024, 1024, true)),
      light: cut(2048, 1024, 1016, 200), sheen: texture({ data: bytes(SOFT), w: 120, h: 24 }), scratches: cut(2048, 1332, 768, 512, true, true),
      caption: cut(2048, 1854, 448, 130, true), sky: texture({ data: bytes(SKY), w: 1, h: 64 })
    };
    gl.useProgram(cap.p); ['A', 'B', 'C', 'D'].forEach((name, i) => gl.uniform1i(cap.u[name], i));
    gl.enable(gl.CULL_FACE); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    return gl;
  };
  const bind = (unit, t) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); };

  const TILT = .2, DEPTH = 2100; // how far the whole scene turns with the pointer (radians), and how strong the perspective is
  const draw = (time, pointer, w, h) => {
    // Cover the box, like the still image does
    const s = Math.max(w / 1920, h / 1080), F = [2 * s / w, 2 * s / h];
    gl.viewport(0, 0, w, h);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(sky.p); gl.bindVertexArray(sky.vao); gl.uniform2f(sky.u.F, ...F); gl.disable(gl.CULL_FACE);
    const ty = TILT * pointer.x, tx = TILT * .75 * pointer.y;
    [[sheet.sky, 0, 0, 1920, 1080], [sheet.caption, 96, 904.6, 330.8, 96]].forEach(([t, ...box], i) => {
      bind(0, t); gl.uniform4f(sky.u.Q, ...box); gl.uniform1f(sky.u.T, i); if (i) gl.enable(gl.BLEND);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    });
    gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST);
    gl.useProgram(cap.p); gl.bindVertexArray(cap.vao); gl.uniform2f(cap.u.F, ...F);
    bind(1, sheet.light); bind(2, sheet.sheen); bind(3, sheet.scratches);
    // The drift grows from nothing, so the first frame is the original layout, the same as the still
    const grow = soft(Math.min(1, time / 3));
    CAPS.forEach((c, i) => {
      const [beat, begin] = FLOAT[i], wave = (k, p) => grow * Math.sin(k * time / beat * Math.PI * 2 + begin + p);
      // Lean up/down and left/right a quarter beat apart: the face slowly looks around instead of spinning
      const lean = mul(turn(1, 0, .17 * wave(1, 1.1)), mul(turn(0, 1, .2 * wave(.76, 2.6)), c.slice(0, 9)));
      const roll = .045 * wave(.62, 0), cr = Math.cos(roll), sr = Math.sin(roll), a = c[11] * cr - c[12] * sr, b = c[12] * cr + c[11] * sr, l = Math.hypot(a, b);
      // The whole scene turns towards the pointer, around the middle of the slide
      const R = mul(turn(a / l, b / l, tx), mul(turn(-b / l, a / l, ty), lean));
      const x = c[9] + 8 * wave(.62, 1.9) - 960, y = c[10] - 16 * wave(1, 0) - 540, near = NEAR[i];
      const depth = -x * Math.sin(ty) - y * Math.sin(tx) + near, z = (1 + .022 * wave(1, .5)) * DEPTH / (DEPTH - depth) * (DEPTH - near) / DEPTH;
      bind(0, sheet.labels[i]);
      gl.uniformMatrix3fv(cap.u.R, false, R);
      gl.uniform4f(cap.u.P, 960 + x * z + near * Math.sin(ty), 540 + y * z + near * Math.sin(tx), 0, 0);
      gl.uniform2f(cap.u.S, a * z, b * z); gl.uniform2f(cap.u.L, c[13], c[14]);
      gl.uniform2f(cap.u.W, 1, i < 2 ? 1.1 : .1); gl.uniform1f(cap.u.I, i);
      gl.clear(gl.DEPTH_BUFFER_BIT); gl.drawElements(gl.TRIANGLES, cap.count, gl.UNSIGNED_SHORT, 0);
    });
  };

  window.folioLive3d('caps', { build, draw });
})();
