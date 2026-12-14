/** Manual visual calibration of actual v3 raster silhouettes. No drawing code.
 * Approximate anchors are not pixel-perfect annotations. Human reference: 140 world px.
 * Logical tile: 50 world px. Do not multiply geometry by camera zoom twice.
 * Door rectangles are source PNG coordinates after crop. Low-confidence nonhuman
 * openings are explicit proxies; never mistake a petrol pump for a doorway.
 */
export const visualScaleContract = {
 adultWorldHeight:140, logicalTileWorldPixels:50, normalDoorWorldHeight:168,
 confidenceMeaning:'Manual visual estimate; medium usually +/-3 source pixels, low +/-5 or partially occluded.',
 application:'Facade world scale = targetOpeningWorldHeight / door.h; multiply source dimensions by it, then divide by 50 for logical w/h. Door world position follows the same scale and source crop origin.',
 collision:'A door rectangle is not a collision footprint. Author facade body/forecourt polygons separately; keep actors outside painted roofs and on a reachable entrance path.',
 furniture:'targetW/targetH describe the whole source rectangle, including projected depth and bundled accessories. Preserve its aspect ratio; use separate collision depth rather than treating all visual height as standing height.',
 status:'Manually inspected metadata; live in-scene retest required after integration.'
};
export const facadeScaleHints = {
  "vienna": {
    "door": {
      "x": 193,
      "y": 198,
      "w": 28,
      "h": 70
    },
    "storeys": 2,
    "sourcePath": "assets/v3/literary-buildings-a/vienna.png",
    "sourceSize": {
      "w": 261,
      "h": 279
    },
    "openingKind": "human",
    "confidence": "medium",
    "approximatePixelTolerance": 3,
    "targetOpeningWorldHeight": 168,
    "notes": "Arched street door at right; include arch, exclude stone surround."
  },
  "maine": {
    "door": {
      "x": 132,
      "y": 186,
      "w": 29,
      "h": 61
    },
    "storeys": 2,
    "sourcePath": "assets/v3/literary-buildings-a/maine.png",
    "sourceSize": {
      "w": 276,
      "h": 259
    },
    "openingKind": "human",
    "confidence": "medium",
    "approximatePixelTolerance": 3,
    "targetOpeningWorldHeight": 168,
    "notes": "Central porch door; exclude porch posts and steps."
  },
  "writers": {
    "door": {
      "x": 166,
      "y": 202,
      "w": 29,
      "h": 65
    },
    "storeys": 2,
    "sourcePath": "assets/v3/literary-buildings-a/writers.png",
    "sourceSize": {
      "w": 243,
      "h": 277
    },
    "openingKind": "human",
    "confidence": "medium",
    "approximatePixelTolerance": 3,
    "targetOpeningWorldHeight": 168,
    "notes": "Right-hand ground-floor writing-house door."
  },
  "cider": {
    "door": {
      "x": 111,
      "y": 165,
      "w": 35,
      "h": 73
    },
    "storeys": 2,
    "sourcePath": "assets/v3/literary-buildings-a/cider.png",
    "sourceSize": {
      "w": 283,
      "h": 255
    },
    "openingKind": "human",
    "confidence": "medium",
    "approximatePixelTolerance": 3,
    "targetOpeningWorldHeight": 168,
    "notes": "Narrow pedestrian door beside cider barrels; exclude lintel."
  },
  "bells": {
    "door": {
      "x": 109,
      "y": 188,
      "w": 44,
      "h": 75
    },
    "storeys": 1,
    "sourcePath": "assets/v3/literary-buildings-a/bells.png",
    "sourceSize": {
      "w": 257,
      "h": 270
    },
    "openingKind": "human",
    "confidence": "medium",
    "approximatePixelTolerance": 3,
    "targetOpeningWorldHeight": 168,
    "notes": "Full arched chapel opening including glazed upper arch; bell tower is not another occupied storey."
  },
  "west": {
    "door": {
      "x": 120,
      "y": 160,
      "w": 44,
      "h": 57
    },
    "storeys": 1,
    "sourcePath": "assets/v3/literary-buildings-a/west.png",
    "sourceSize": {
      "w": 288,
      "h": 222
    },
    "openingKind": "human",
    "confidence": "medium",
    "approximatePixelTolerance": 3,
    "targetOpeningWorldHeight": 168,
    "notes": "Plain central kitchen door; tiled canopy is not part of opening."
  },
  "eden": {
    "door": {
      "x": 122,
      "y": 143,
      "w": 34,
      "h": 78
    },
    "storeys": 1,
    "sourcePath": "assets/v3/literary-buildings-a/eden.png",
    "sourceSize": {
      "w": 277,
      "h": 235
    },
    "openingKind": "human",
    "confidence": "medium",
    "approximatePixelTolerance": 3,
    "targetOpeningWorldHeight": 168,
    "notes": "Arched greenhouse door; transparent glazing still belongs to the door."
  },
  "ranch": {
    "door": {
      "x": 74,
      "y": 111,
      "w": 70,
      "h": 93
    },
    "storeys": 1,
    "sourcePath": "assets/v3/literary-buildings-a/ranch.png",
    "sourceSize": {
      "w": 291,
      "h": 211
    },
    "openingKind": "animal-stall",
    "confidence": "low",
    "approximatePixelTolerance": 5,
    "targetOpeningWorldHeight": 182,
    "notes": "No normal human door is painted. Approximate full open stall clearance above and behind half-gate; not the half-gate height. Manual art review required."
  },
  "harbor": {
    "door": {
      "x": 225,
      "y": 177,
      "w": 31,
      "h": 67
    },
    "storeys": 1,
    "sourcePath": "assets/v3/literary-buildings-a/harbor.png",
    "sourceSize": {
      "w": 283,
      "h": 253
    },
    "openingKind": "human",
    "confidence": "medium",
    "approximatePixelTolerance": 3,
    "targetOpeningWorldHeight": 168,
    "notes": "Pedestrian door under right-hand awning; exclude fish sign and chimney."
  },
  "estate": {
    "door": {
      "x": 132,
      "y": 179,
      "w": 31,
      "h": 61
    },
    "storeys": 2,
    "sourcePath": "assets/v3/literary-buildings-a/estate.png",
    "sourceSize": {
      "w": 290,
      "h": 249
    },
    "openingKind": "human",
    "confidence": "medium",
    "approximatePixelTolerance": 3,
    "targetOpeningWorldHeight": 168,
    "notes": "Central ground-floor entrance below balcony; dormers are attic rooms."
  },
  "motor": {
    "door": {
      "x": 136,
      "y": 141,
      "w": 31,
      "h": 61
    },
    "storeys": 1,
    "sourcePath": "assets/v3/literary-buildings-a/motor.png",
    "sourceSize": {
      "w": 300,
      "h": 217
    },
    "openingKind": "human",
    "confidence": "medium",
    "approximatePixelTolerance": 3,
    "targetOpeningWorldHeight": 168,
    "notes": "Central diner door below flat canopy; do not measure rooftop sign."
  },
  "desert": {
    "door": {
      "x": 181,
      "y": 129,
      "w": 44,
      "h": 76
    },
    "storeys": 1,
    "sourcePath": "assets/v3/literary-buildings-a/desert.png",
    "sourceSize": {
      "w": 270,
      "h": 220
    },
    "openingKind": "human",
    "confidence": "medium",
    "approximatePixelTolerance": 3,
    "targetOpeningWorldHeight": 168,
    "notes": "Right-hand cafe door, excluding thick timber surround."
  },
  "concrete": {
    "door": {
      "x": 95,
      "y": 108,
      "w": 118,
      "h": 94
    },
    "storeys": 1,
    "sourcePath": "assets/v3/literary-buildings-a/concrete.png",
    "sourceSize": {
      "w": 272,
      "h": 213
    },
    "openingKind": "garage",
    "confidence": "low",
    "approximatePixelTolerance": 5,
    "targetOpeningWorldHeight": 238,
    "notes": "No normal person door. Main opening contains car; red object at right is a petrol pump, not a door. Use garage clearance override."
  },
  "openroad": {
    "door": {
      "x": 170,
      "y": 120,
      "w": 28,
      "h": 58
    },
    "storeys": 1,
    "sourcePath": "assets/v3/literary-buildings-a/openroad.png",
    "sourceSize": {
      "w": 285,
      "h": 193
    },
    "openingKind": "human",
    "confidence": "medium",
    "approximatePixelTolerance": 3,
    "targetOpeningWorldHeight": 168,
    "notes": "Small central roadhouse door under porch."
  },
  "university": {
    "door": {
      "x": 130,
      "y": 215,
      "w": 26,
      "h": 42
    },
    "storeys": 2,
    "sourcePath": "assets/v3/literary-buildings-a/university.png",
    "sourceSize": {
      "w": 283,
      "h": 266
    },
    "openingKind": "human",
    "confidence": "medium",
    "approximatePixelTolerance": 3,
    "targetOpeningWorldHeight": 168,
    "notes": "Central ground-floor double door below arched lintel; dome is an architectural tower, not a human-scale door."
  },
  "wilderness": {
    "door": {
      "x": 130,
      "y": 113,
      "w": 30,
      "h": 59
    },
    "storeys": 1,
    "sourcePath": "assets/v3/literary-buildings-a/wilderness.png",
    "sourceSize": {
      "w": 284,
      "h": 205
    },
    "openingKind": "human",
    "confidence": "medium",
    "approximatePixelTolerance": 3,
    "targetOpeningWorldHeight": 168,
    "notes": "Central cabin door; exclude roof overhang and log surround."
  },
  "milltown": {
    "door": {
      "x": 39,
      "y": 211,
      "w": 21,
      "h": 43
    },
    "storeys": 3,
    "sourcePath": "assets/v3/literary-buildings-b/milltown.png",
    "sourceSize": {
      "w": 274,
      "h": 258
    },
    "openingKind": "human",
    "confidence": "medium",
    "approximatePixelTolerance": 3,
    "targetOpeningWorldHeight": 168,
    "notes": "Small pedestrian door in left lean-to; central mill loading bay and waterwheel are not person doors."
  },
  "paris": {
    "door": {
      "x": 169,
      "y": 198,
      "w": 24,
      "h": 67
    },
    "storeys": 2,
    "sourcePath": "assets/v3/literary-buildings-b/paris.png",
    "sourceSize": {
      "w": 228,
      "h": 274
    },
    "openingKind": "human",
    "confidence": "medium",
    "approximatePixelTolerance": 3,
    "targetOpeningWorldHeight": 168,
    "notes": "Right street door with glazed upper section; exclude shop awning."
  },
  "country": {
    "door": {
      "x": 72,
      "y": 164,
      "w": 19,
      "h": 50
    },
    "storeys": 1,
    "sourcePath": "assets/v3/literary-buildings-b/country.png",
    "sourceSize": {
      "w": 274,
      "h": 222
    },
    "openingKind": "human",
    "confidence": "medium",
    "approximatePixelTolerance": 3,
    "targetOpeningWorldHeight": 168,
    "notes": "Small cottage door left of central window; attic dormers are separate from the door scale."
  },
  "manor": {
    "door": {
      "x": 123,
      "y": 182,
      "w": 26,
      "h": 47
    },
    "storeys": 2,
    "sourcePath": "assets/v3/literary-buildings-b/manor.png",
    "sourceSize": {
      "w": 275,
      "h": 246
    },
    "openingKind": "human",
    "confidence": "medium",
    "approximatePixelTolerance": 3,
    "targetOpeningWorldHeight": 168,
    "notes": "Central double-leaf ground entrance; exclude classical surround and steps."
  },
  "sanatorium": {
    "door": {
      "x": 138,
      "y": 181,
      "w": 29,
      "h": 44
    },
    "storeys": 3,
    "sourcePath": "assets/v3/literary-buildings-b/sanatorium.png",
    "sourceSize": {
      "w": 276,
      "h": 242
    },
    "openingKind": "human",
    "confidence": "medium",
    "approximatePixelTolerance": 3,
    "targetOpeningWorldHeight": 168,
    "notes": "Central double door under stone arch. Large institution needs a larger overall silhouette than one-storey huts."
  },
  "venice": {
    "door": {
      "x": 94,
      "y": 199,
      "w": 28,
      "h": 46
    },
    "storeys": 2,
    "sourcePath": "assets/v3/literary-buildings-b/venice.png",
    "sourceSize": {
      "w": 263,
      "h": 270
    },
    "openingKind": "human",
    "confidence": "medium",
    "approximatePixelTolerance": 3,
    "targetOpeningWorldHeight": 168,
    "notes": "Central pedestrian entrance between ground-floor arches; water gate arches are not ordinary doors."
  },
  "island": {
    "door": {
      "x": 129,
      "y": 143,
      "w": 25,
      "h": 59
    },
    "storeys": 1,
    "sourcePath": "assets/v3/literary-buildings-b/island.png",
    "sourceSize": {
      "w": 267,
      "h": 214
    },
    "openingKind": "human",
    "confidence": "medium",
    "approximatePixelTolerance": 3,
    "targetOpeningWorldHeight": 168,
    "notes": "Blue cottage door below heavy lintel; do not include lintel or thatch."
  },
  "caribbean": {
    "door": {
      "x": 76,
      "y": 113,
      "w": 25,
      "h": 64
    },
    "storeys": 1,
    "sourcePath": "assets/v3/literary-buildings-b/caribbean.png",
    "sourceSize": {
      "w": 282,
      "h": 224
    },
    "openingKind": "human",
    "confidence": "low",
    "approximatePixelTolerance": 5,
    "targetOpeningWorldHeight": 168,
    "notes": "Dark porch doorway partially obscured by crate and railing; lower sill is estimated at veranda floor. Verify after removing occluding props in source art."
  },
  "festival": {
    "door": {
      "x": 136,
      "y": 207,
      "w": 26,
      "h": 49
    },
    "storeys": 2,
    "sourcePath": "assets/v3/literary-buildings-b/festival.png",
    "sourceSize": {
      "w": 267,
      "h": 265
    },
    "openingKind": "human",
    "confidence": "medium",
    "approximatePixelTolerance": 3,
    "targetOpeningWorldHeight": 168,
    "notes": "Central paired-leaf cafe door under arcade, excluding flags and arch masonry."
  },
  "manhattan": {
    "door": {
      "x": 159,
      "y": 213,
      "w": 21,
      "h": 49
    },
    "storeys": 3,
    "sourcePath": "assets/v3/literary-buildings-b/manhattan.png",
    "sourceSize": {
      "w": 210,
      "h": 283
    },
    "openingKind": "human",
    "confidence": "medium",
    "approximatePixelTolerance": 3,
    "targetOpeningWorldHeight": 168,
    "notes": "Right street entrance below fire escape; exclude snowy steps."
  },
  "newfoundland": {
    "door": {
      "x": 106,
      "y": 138,
      "w": 61,
      "h": 54
    },
    "storeys": 1,
    "sourcePath": "assets/v3/literary-buildings-b/newfoundland.png",
    "sourceSize": {
      "w": 269,
      "h": 224
    },
    "openingKind": "double-loading",
    "confidence": "medium",
    "approximatePixelTolerance": 3,
    "targetOpeningWorldHeight": 168,
    "notes": "Wide double-leaf fish shed entrance, about human-height despite its width; no need to scale to a garage height."
  },
  "wyoming": {
    "door": {
      "x": 72,
      "y": 163,
      "w": 80,
      "h": 57
    },
    "storeys": 2,
    "sourcePath": "assets/v3/literary-buildings-b/wyoming.png",
    "sourceSize": {
      "w": 273,
      "h": 229
    },
    "openingKind": "barn",
    "confidence": "low",
    "approximatePixelTolerance": 5,
    "targetOpeningWorldHeight": 196,
    "notes": "Only wide barn double doors are visible. Pedestrian opening absent; target is a modest agricultural loading opening, not a giant human door."
  },
  "ashenroad": {
    "door": {
      "x": 125,
      "y": 139,
      "w": 61,
      "h": 70
    },
    "storeys": 1,
    "sourcePath": "assets/v3/literary-buildings-b/ashenroad.png",
    "sourceSize": {
      "w": 276,
      "h": 220
    },
    "openingKind": "open-shelter",
    "confidence": "low",
    "approximatePixelTolerance": 5,
    "targetOpeningWorldHeight": 182,
    "notes": "No door is painted. Approximate open bay from beam underside to floor; back wall and benches remain visible. Clearance is a proxy, not a discovered door."
  },
  "prague": {
    "door": {
      "x": 111,
      "y": 224,
      "w": 28,
      "h": 49
    },
    "storeys": 2,
    "sourcePath": "assets/v3/literary-buildings-b/prague.png",
    "sourceSize": {
      "w": 249,
      "h": 280
    },
    "openingKind": "human",
    "confidence": "medium",
    "approximatePixelTolerance": 3,
    "targetOpeningWorldHeight": 168,
    "notes": "Central arched municipal entrance; exclude stone arch surround."
  },
  "lisbon": {
    "door": {
      "x": 52,
      "y": 202,
      "w": 33,
      "h": 59
    },
    "storeys": 2,
    "sourcePath": "assets/v3/literary-buildings-b/lisbon.png",
    "sourceSize": {
      "w": 244,
      "h": 271
    },
    "openingKind": "human",
    "confidence": "medium",
    "approximatePixelTolerance": 3,
    "targetOpeningWorldHeight": 168,
    "notes": "Left green entrance below balcony; include rectangular leaf, not arched fanlight."
  },
  "suffolk": {
    "door": {
      "x": 124,
      "y": 208,
      "w": 17,
      "h": 50
    },
    "storeys": 1,
    "sourcePath": "assets/v3/literary-buildings-b/suffolk.png",
    "sourceSize": {
      "w": 242,
      "h": 269
    },
    "openingKind": "human",
    "confidence": "medium",
    "approximatePixelTolerance": 3,
    "targetOpeningWorldHeight": 168,
    "notes": "Small keeper cottage door; lighthouse lantern is not another occupied storey."
  },
  "mountains": {
    "door": {
      "x": 122,
      "y": 153,
      "w": 32,
      "h": 47
    },
    "storeys": 1,
    "sourcePath": "assets/v3/outdoors/lodge.png",
    "sourceSize": {
      "w": 284,
      "h": 231
    },
    "openingKind": "human",
    "confidence": "medium",
    "approximatePixelTolerance": 3,
    "targetOpeningWorldHeight": 168,
    "notes": "Central lodge door under porch; exclude snow and porch beams."
  },
  "railway": {
    "door": {
      "x": 114,
      "y": 153,
      "w": 31,
      "h": 41
    },
    "storeys": 1,
    "sourcePath": "assets/v3/outdoors/station.png",
    "sourceSize": {
      "w": 290,
      "h": 220
    },
    "openingKind": "human",
    "confidence": "medium",
    "approximatePixelTolerance": 3,
    "targetOpeningWorldHeight": 168,
    "notes": "Central station double entrance; use this rather than dormer window or porch column height."
  }
};
export const furnitureScaleHints = {
  panrail:{"targetW":2.3416317991631797,"targetH":1.95,"targetWorldWidth":117.081589958159,"targetWorldHeight":97.5,"adultHeightRatio":0.6964285714285715,"sourcePath":"assets/v3/kitchen-v4/panrail.png","sourceSize":{"w":574,"h":478},"confidence":"high","notes":"Full silhouette includes utensils above the work surface."},
  sink:{"targetW":2.6687234042553194,"targetH":2.22,"targetWorldWidth":133.43617021276597,"targetWorldHeight":111.00000000000001,"adultHeightRatio":0.7928571428571429,"sourcePath":"assets/v3/kitchen-v4/sink.png","sourceSize":{"w":565,"h":470},"confidence":"high","notes":"Full silhouette includes utensils above the work surface."},
  produce:{"targetW":2.469974554707379,"targetH":1.7,"targetWorldWidth":123.49872773536896,"targetWorldHeight":85,"adultHeightRatio":0.6071428571428572,"sourcePath":"assets/v3/kitchen-v4/produce.png","sourceSize":{"w":571,"h":393},"confidence":"high","notes":"Full silhouette includes utensils above the work surface."},
  trolley:{"targetW":2.6703389830508475,"targetH":2.3,"targetWorldWidth":133.51694915254237,"targetWorldHeight":115,"adultHeightRatio":0.8214285714285714,"sourcePath":"assets/v3/kitchen-v4/trolley.png","sourceSize":{"w":548,"h":472},"workingSurfaceY":205,"confidence":"high","notes":"Upper serving-tray front lip is source y205; its height above the wheel baseline is about 65 world pixels, below the cooking surfaces. Teapot and flowers are not the working-height reference."},
  "prepbench": {
    "targetW": 5.157666214382632,
    "targetH": 2.6,
    "targetWorldWidth": 257.8833107191316,
    "targetWorldHeight": 130,
    "adultHeightRatio": 0.9285714285714286,
    "sourcePath": "assets/v3/kitchen-v4/prep-table.png",
    "sourceSize": {"w": 1462, "h": 737},
    "workingSurfaceY": 355,
    "confidence": "high",
    "notes": "Front working lip is source y355, so the bench surface stands about 67 world pixels above its feet beside a 140-world-pixel adult. The bowl and projected tabletop depth are not the working-height reference. Preserve the original 1462/737 aspect."
  },
  "coffeetable": {
    "targetW": 2.0448,
    "targetH": 1.76,
    "targetWorldWidth": 102.24,
    "targetWorldHeight": 88,
    "adultHeightRatio": 0.629,
    "sourcePath": "assets/v3/details/coffeetable.png",
    "sourceSize": {
      "w": 280,
      "h": 241
    },
    "confidence": "medium",
    "notes": "Low coffee table plus attached books and flower vase: furniture body is lower than total silhouette."
  },
  "stool": {
    "targetW": 1.1474,
    "targetH": 1.12,
    "targetWorldWidth": 57.37,
    "targetWorldHeight": 56,
    "adultHeightRatio": 0.4,
    "sourcePath": "assets/v3/details/stool.png",
    "sourceSize": {
      "w": 167,
      "h": 163
    },
    "confidence": "medium",
    "notes": "Visually inspected actual cropped silhouette; preserve aspect ratio and validate beside a standing adult in the approved projection."
  },
  "painting": {
    "targetW": 2.3816,
    "targetH": 1.64,
    "targetWorldWidth": 119.08,
    "targetWorldHeight": 82,
    "adultHeightRatio": 0.586,
    "sourcePath": "assets/v3/details/painting.png",
    "sourceSize": {
      "w": 228,
      "h": 157
    },
    "confidence": "medium",
    "notes": "Visually inspected actual cropped silhouette; preserve aspect ratio and validate beside a standing adult in the approved projection."
  },
  "clock": {
    "targetW": 1.6992,
    "targetH": 3.8,
    "targetWorldWidth": 84.96,
    "targetWorldHeight": 190,
    "adultHeightRatio": 1.357,
    "sourcePath": "assets/v3/details/clock.png",
    "sourceSize": {
      "w": 127,
      "h": 284
    },
    "confidence": "medium",
    "notes": "Visually inspected actual cropped silhouette; preserve aspect ratio and validate beside a standing adult in the approved projection."
  },
  "flowers": {
    "targetW": 0.7836,
    "targetH": 0.92,
    "targetWorldWidth": 39.18,
    "targetWorldHeight": 46,
    "adultHeightRatio": 0.329,
    "sourcePath": "assets/v3/details/flowers.png",
    "sourceSize": {
      "w": 178,
      "h": 209
    },
    "confidence": "medium",
    "notes": "Visually inspected actual cropped silhouette; preserve aspect ratio and validate beside a standing adult in the approved projection."
  },
  "luggage": {
    "targetW": 1.2876,
    "targetH": 1.08,
    "targetWorldWidth": 64.38,
    "targetWorldHeight": 54,
    "adultHeightRatio": 0.386,
    "sourcePath": "assets/v3/details/luggage.png",
    "sourceSize": {
      "w": 217,
      "h": 182
    },
    "confidence": "medium",
    "notes": "Visually inspected actual cropped silhouette; preserve aspect ratio and validate beside a standing adult in the approved projection."
  },
  "keyrack": {
    "targetW": 1.9972,
    "targetH": 1.22,
    "targetWorldWidth": 99.86,
    "targetWorldHeight": 61,
    "adultHeightRatio": 0.436,
    "sourcePath": "assets/v3/details/keyrack.png",
    "sourceSize": {
      "w": 239,
      "h": 146
    },
    "confidence": "medium",
    "notes": "Visually inspected actual cropped silhouette; preserve aspect ratio and validate beside a standing adult in the approved projection."
  },
  "oillamp": {
    "targetW": 0.6096,
    "targetH": 0.98,
    "targetWorldWidth": 30.48,
    "targetWorldHeight": 49,
    "adultHeightRatio": 0.35,
    "sourcePath": "assets/v3/details/oillamp.png",
    "sourceSize": {
      "w": 135,
      "h": 217
    },
    "confidence": "medium",
    "notes": "Visually inspected actual cropped silhouette; preserve aspect ratio and validate beside a standing adult in the approved projection."
  },
  "breakfast": {
    "targetW": 1.3112,
    "targetH": 0.86,
    "targetWorldWidth": 65.56,
    "targetWorldHeight": 43,
    "adultHeightRatio": 0.307,
    "sourcePath": "assets/v3/details/breakfast.png",
    "sourceSize": {
      "w": 279,
      "h": 183
    },
    "confidence": "medium",
    "notes": "Visually inspected actual cropped silhouette; preserve aspect ratio and validate beside a standing adult in the approved projection."
  },
  "sconce": {
    "targetW": 0.6974,
    "targetH": 0.98,
    "targetWorldWidth": 34.87,
    "targetWorldHeight": 49,
    "adultHeightRatio": 0.35,
    "sourcePath": "assets/v3/details/sconce.png",
    "sourceSize": {
      "w": 111,
      "h": 156
    },
    "confidence": "medium",
    "notes": "Visually inspected actual cropped silhouette; preserve aspect ratio and validate beside a standing adult in the approved projection."
  },
  "plantstand": {
    "targetW": 1.6098,
    "targetH": 2.36,
    "targetWorldWidth": 80.49,
    "targetWorldHeight": 118,
    "adultHeightRatio": 0.843,
    "sourcePath": "assets/v3/details/plantstand.png",
    "sourceSize": {
      "w": 191,
      "h": 280
    },
    "confidence": "medium",
    "notes": "Visually inspected actual cropped silhouette; preserve aspect ratio and validate beside a standing adult in the approved projection."
  },
  "umbrellas": {
    "targetW": 0.8504,
    "targetH": 1.78,
    "targetWorldWidth": 42.52,
    "targetWorldHeight": 89,
    "adultHeightRatio": 0.636,
    "sourcePath": "assets/v3/details/umbrellas.png",
    "sourceSize": {
      "w": 129,
      "h": 270
    },
    "confidence": "medium",
    "notes": "Visually inspected actual cropped silhouette; preserve aspect ratio and validate beside a standing adult in the approved projection."
  },
  "diningchair": {
    "targetW": 1.228,
    "targetH": 2.06,
    "targetWorldWidth": 61.4,
    "targetWorldHeight": 103,
    "adultHeightRatio": 0.736,
    "sourcePath": "assets/v3/details/diningchair.png",
    "sourceSize": {
      "w": 155,
      "h": 260
    },
    "confidence": "medium",
    "notes": "Visually inspected actual cropped silhouette; preserve aspect ratio and validate beside a standing adult in the approved projection."
  },
  "piano": {
    "targetW": 2.8408,
    "targetH": 2.82,
    "targetWorldWidth": 142.04,
    "targetWorldHeight": 141,
    "adultHeightRatio": 1.007,
    "sourcePath": "assets/v3/details/piano.png",
    "sourceSize": {
      "w": 273,
      "h": 271
    },
    "confidence": "medium",
    "notes": "Visually inspected actual cropped silhouette; preserve aspect ratio and validate beside a standing adult in the approved projection."
  },
  "sidetable": {
    "targetW": 1.2586,
    "targetH": 1.48,
    "targetWorldWidth": 62.93,
    "targetWorldHeight": 74,
    "adultHeightRatio": 0.529,
    "sourcePath": "assets/v3/details/sidetable.png",
    "sourceSize": {
      "w": 199,
      "h": 234
    },
    "confidence": "medium",
    "notes": "Visually inspected actual cropped silhouette; preserve aspect ratio and validate beside a standing adult in the approved projection."
  },
  "windowbench": {
    "targetW": 2.5324,
    "targetH": 1.66,
    "targetWorldWidth": 126.62,
    "targetWorldHeight": 83,
    "adultHeightRatio": 0.593,
    "sourcePath": "assets/v3/details/windowbench.png",
    "sourceSize": {
      "w": 299,
      "h": 196
    },
    "confidence": "medium",
    "notes": "Visually inspected actual cropped silhouette; preserve aspect ratio and validate beside a standing adult in the approved projection."
  },
  "counter": {
    "targetW": 3.503,
    "targetH": 2.7,
    "targetWorldWidth": 175.15,
    "targetWorldHeight": 135,
    "adultHeightRatio": 0.964,
    "sourcePath": "assets/v3/furniture/counter.png",
    "sourceSize": {
      "w": 301,
      "h": 232
    },
    "confidence": "medium",
    "notes": "Includes attached reading lamp and bell; bare counter top must remain below adult chest."
  },
  "fireplace": {
    "targetW": 3.1332,
    "targetH": 4.2,
    "targetWorldWidth": 156.66,
    "targetWorldHeight": 210,
    "adultHeightRatio": 1.5,
    "sourcePath": "assets/v3/furniture/fireplace.png",
    "sourceSize": {
      "w": 232,
      "h": 311
    },
    "confidence": "medium",
    "notes": "Visually inspected actual cropped silhouette; preserve aspect ratio and validate beside a standing adult in the approved projection."
  },
  "window": {
    "targetW": 3.1346,
    "targetH": 3.16,
    "targetWorldWidth": 156.73,
    "targetWorldHeight": 158,
    "adultHeightRatio": 1.129,
    "sourcePath": "assets/v3/furniture/window.png",
    "sourceSize": {
      "w": 246,
      "h": 248
    },
    "confidence": "medium",
    "notes": "Visually inspected actual cropped silhouette; preserve aspect ratio and validate beside a standing adult in the approved projection."
  },
  "bookcase": {
    "targetW": 2.8054,
    "targetH": 3.6,
    "targetWorldWidth": 140.27,
    "targetWorldHeight": 180,
    "adultHeightRatio": 1.286,
    "sourcePath": "assets/v3/furniture/bookcase.png",
    "sourceSize": {
      "w": 233,
      "h": 299
    },
    "confidence": "medium",
    "notes": "Visually inspected actual cropped silhouette; preserve aspect ratio and validate beside a standing adult in the approved projection."
  },
  "sofa": {
    "targetW": 3.4524,
    "targetH": 2.1,
    "targetWorldWidth": 172.62,
    "targetWorldHeight": 105,
    "adultHeightRatio": 0.75,
    "sourcePath": "assets/v3/furniture/sofa.png",
    "sourceSize": {
      "w": 314,
      "h": 191
    },
    "confidence": "medium",
    "notes": "Visually inspected actual cropped silhouette; preserve aspect ratio and validate beside a standing adult in the approved projection."
  },
  "armchair": {
    "targetW": 1.877,
    "targetH": 2.22,
    "targetWorldWidth": 93.85,
    "targetWorldHeight": 111,
    "adultHeightRatio": 0.793,
    "sourcePath": "assets/v3/furniture/armchair.png",
    "sourceSize": {
      "w": 197,
      "h": 233
    },
    "confidence": "medium",
    "notes": "Visually inspected actual cropped silhouette; preserve aspect ratio and validate beside a standing adult in the approved projection."
  },
  "bed": {
    "targetW": 3.2992,
    "targetH": 3.06,
    "targetWorldWidth": 164.96,
    "targetWorldHeight": 153,
    "adultHeightRatio": 1.093,
    "sourcePath": "assets/v3/furniture/bed.png",
    "sourceSize": {
      "w": 262,
      "h": 243
    },
    "confidence": "medium",
    "notes": "Perspective includes mattress length and headboard; not a standing vertical object."
  },
  "door": {
    "targetW": 2.2354,
    "targetH": 3.36,
    "targetWorldWidth": 111.77,
    "targetWorldHeight": 168,
    "adultHeightRatio": 1.2,
    "sourcePath": "assets/v3/furniture/door.png",
    "sourceSize": {
      "w": 165,
      "h": 248
    },
    "confidence": "medium",
    "notes": "Visually inspected actual cropped silhouette; preserve aspect ratio and validate beside a standing adult in the approved projection."
  },
  "diningtable": {
    "targetW": 2.812,
    "targetH": 2.34,
    "targetWorldWidth": 140.6,
    "targetWorldHeight": 117,
    "adultHeightRatio": 0.836,
    "sourcePath": "assets/v3/furniture/diningtable.png",
    "sourceSize": {
      "w": 280,
      "h": 233
    },
    "confidence": "medium",
    "notes": "Bundled two chairs and flower vase; total height is not the physical table height."
  },
  "stove": {
    "targetW": 2.3854,
    "targetH": 2.94,
    "targetWorldWidth": 119.27,
    "targetWorldHeight": 147,
    "adultHeightRatio": 1.05,
    "sourcePath": "assets/v3/furniture/stove.png",
    "sourceSize": {
      "w": 228,
      "h": 281
    },
    "confidence": "medium",
    "notes": "Includes tall stovepipe; range body is well below total silhouette height."
  },
  "pantry": {
    "targetW": 2.9226,
    "targetH": 3.42,
    "targetWorldWidth": 146.13,
    "targetWorldHeight": 171,
    "adultHeightRatio": 1.221,
    "sourcePath": "assets/v3/furniture/pantry.png",
    "sourceSize": {
      "w": 235,
      "h": 275
    },
    "confidence": "medium",
    "notes": "Visually inspected actual cropped silhouette; preserve aspect ratio and validate beside a standing adult in the approved projection."
  },
  "fern": {
    "targetW": 1.9142,
    "targetH": 1.86,
    "targetWorldWidth": 95.71,
    "targetWorldHeight": 93,
    "adultHeightRatio": 0.664,
    "sourcePath": "assets/v3/furniture/fern.png",
    "sourceSize": {
      "w": 247,
      "h": 240
    },
    "confidence": "medium",
    "notes": "Visually inspected actual cropped silhouette; preserve aspect ratio and validate beside a standing adult in the approved projection."
  },
  "rug": {
    "targetW": 7.6698,
    "targetH": 3.0,
    "targetWorldWidth": 383.49,
    "targetWorldHeight": 150,
    "adultHeightRatio": 1.071,
    "sourcePath": "assets/v3/furniture/rug.png",
    "sourceSize": {
      "w": 1061,
      "h": 415
    },
    "confidence": "medium",
    "notes": "Ground-plane projection: height expresses floor area, not vertical height."
  },
  "braidedrug": {
    "targetW": 2.985,
    "targetH": 2.2,
    "targetWorldWidth": 149.25,
    "targetWorldHeight": 110,
    "adultHeightRatio": 0.786,
    "sourcePath": "assets/v3/furniture/braidedrug.png",
    "sourceSize": {
      "w": 270,
      "h": 199
    },
    "confidence": "medium",
    "notes": "Ground-plane projection: height expresses floor area, not vertical height."
  },
  "desk": {
    "targetW": 2.5572,
    "targetH": 2.28,
    "targetWorldWidth": 127.86,
    "targetWorldHeight": 114,
    "adultHeightRatio": 0.814,
    "sourcePath": "assets/v3/furniture/desk.png",
    "sourceSize": {
      "w": 286,
      "h": 255
    },
    "confidence": "medium",
    "notes": "Bundled desk, chair and lamp; total silhouette <= 0.85 adult height."
  },
  "lamp": {
    "targetW": 0.8362,
    "targetH": 1.14,
    "targetWorldWidth": 41.81,
    "targetWorldHeight": 57,
    "adultHeightRatio": 0.407,
    "sourcePath": "assets/v3/items/lamp.png",
    "sourceSize": {
      "w": 201,
      "h": 274
    },
    "confidence": "medium",
    "notes": "Visually inspected actual cropped silhouette; preserve aspect ratio and validate beside a standing adult in the approved projection."
  },
  "chair": {
    "targetW": 2.0834,
    "targetH": 2.24,
    "targetWorldWidth": 104.17,
    "targetWorldHeight": 112,
    "adultHeightRatio": 0.8,
    "sourcePath": "assets/v3/items/chair.png",
    "sourceSize": {
      "w": 266,
      "h": 286
    },
    "confidence": "medium",
    "notes": "Visually inspected actual cropped silhouette; preserve aspect ratio and validate beside a standing adult in the approved projection."
  },
  "photo": {
    "targetW": 1.398,
    "targetH": 1.08,
    "targetWorldWidth": 69.9,
    "targetWorldHeight": 54,
    "adultHeightRatio": 0.386,
    "sourcePath": "assets/v3/items/photo.png",
    "sourceSize": {
      "w": 255,
      "h": 197
    },
    "confidence": "medium",
    "notes": "Visually inspected actual cropped silhouette; preserve aspect ratio and validate beside a standing adult in the approved projection."
  },
  "lit_vienna": {
    "targetW": 1.1128,
    "targetH": 2.04,
    "targetWorldWidth": 55.64,
    "targetWorldHeight": 102,
    "adultHeightRatio": 0.729,
    "sourcePath": "assets/v3/literary-keepsakes-a/vienna.png",
    "sourceSize": {
      "w": 132,
      "h": 242
    },
    "confidence": "medium",
    "notes": "Simple sitting-chair back at 0.73 adult height; preserve narrow bentwood silhouette."
  },
  "lit_maine": {
    "targetW": 1.9496,
    "targetH": 2.2,
    "targetWorldWidth": 97.48,
    "targetWorldHeight": 110,
    "adultHeightRatio": 0.786,
    "sourcePath": "assets/v3/literary-keepsakes-a/maine.png",
    "sourceSize": {
      "w": 218,
      "h": 246
    },
    "confidence": "medium",
    "notes": "Rocking chair at 0.79 adult height; rockers need a wider floor footprint."
  },
  "lit_writers": {
    "targetW": 0.9134,
    "targetH": 0.86,
    "targetWorldWidth": 45.67,
    "targetWorldHeight": 43,
    "adultHeightRatio": 0.307,
    "sourcePath": "assets/v3/literary-keepsakes-a/writers.png",
    "sourceSize": {
      "w": 205,
      "h": 193
    },
    "confidence": "medium",
    "notes": "Desktop typewriter, not a full writing table."
  },
  "lit_cider": {
    "targetW": 1.5642,
    "targetH": 2.0,
    "targetWorldWidth": 78.21,
    "targetWorldHeight": 100,
    "adultHeightRatio": 0.714,
    "sourcePath": "assets/v3/literary-keepsakes-a/cider.png",
    "sourceSize": {
      "w": 183,
      "h": 234
    },
    "confidence": "medium",
    "notes": "Visually inspected actual cropped silhouette; preserve aspect ratio and validate beside a standing adult in the approved projection."
  },
  "lit_bells": {
    "targetW": 0.486,
    "targetH": 0.44,
    "targetWorldWidth": 24.3,
    "targetWorldHeight": 22,
    "adultHeightRatio": 0.157,
    "sourcePath": "assets/v3/literary-keepsakes-a/bells.png",
    "sourceSize": {
      "w": 148,
      "h": 134
    },
    "confidence": "medium",
    "notes": "Small counter bell, not a standing monument."
  },
  "lit_west": {
    "targetW": 0.852,
    "targetH": 0.96,
    "targetWorldWidth": 42.6,
    "targetWorldHeight": 48,
    "adultHeightRatio": 0.343,
    "sourcePath": "assets/v3/literary-keepsakes-a/west.png",
    "sourceSize": {
      "w": 229,
      "h": 258
    },
    "confidence": "medium",
    "notes": "Folded quilt rather than full spread bedcover; crop contains a stray top fragment."
  },
  "lit_eden": {
    "targetW": 2.715,
    "targetH": 2.14,
    "targetWorldWidth": 135.75,
    "targetWorldHeight": 107,
    "adultHeightRatio": 0.764,
    "sourcePath": "assets/v3/literary-keepsakes-a/eden.png",
    "sourceSize": {
      "w": 255,
      "h": 201
    },
    "confidence": "medium",
    "notes": "Visually inspected actual cropped silhouette; preserve aspect ratio and validate beside a standing adult in the approved projection."
  },
  "lit_ranch": {
    "targetW": 0.414,
    "targetH": 0.64,
    "targetWorldWidth": 20.7,
    "targetWorldHeight": 32,
    "adultHeightRatio": 0.229,
    "sourcePath": "assets/v3/literary-keepsakes-a/ranch.png",
    "sourceSize": {
      "w": 141,
      "h": 218
    },
    "confidence": "medium",
    "notes": "Carved tabletop rabbit, not a living rabbit-sized NPC."
  },
  "lit_harbor": {
    "targetW": 1.3538,
    "targetH": 1.24,
    "targetWorldWidth": 67.69,
    "targetWorldHeight": 62,
    "adultHeightRatio": 0.443,
    "sourcePath": "assets/v3/literary-keepsakes-a/harbor.png",
    "sourceSize": {
      "w": 214,
      "h": 196
    },
    "confidence": "medium",
    "notes": "Visually inspected actual cropped silhouette; preserve aspect ratio and validate beside a standing adult in the approved projection."
  },
  "lit_estate": {
    "targetW": 0.8986,
    "targetH": 1.14,
    "targetWorldWidth": 44.93,
    "targetWorldHeight": 57,
    "adultHeightRatio": 0.407,
    "sourcePath": "assets/v3/literary-keepsakes-a/estate.png",
    "sourceSize": {
      "w": 175,
      "h": 222
    },
    "confidence": "medium",
    "notes": "Visually inspected actual cropped silhouette; preserve aspect ratio and validate beside a standing adult in the approved projection."
  },
  "lit_motor": {
    "targetW": 0.8914,
    "targetH": 0.8,
    "targetWorldWidth": 44.57,
    "targetWorldHeight": 40,
    "adultHeightRatio": 0.286,
    "sourcePath": "assets/v3/literary-keepsakes-a/motor.png",
    "sourceSize": {
      "w": 195,
      "h": 175
    },
    "confidence": "medium",
    "notes": "Visually inspected actual cropped silhouette; preserve aspect ratio and validate beside a standing adult in the approved projection."
  },
  "lit_desert": {
    "targetW": 0.5428,
    "targetH": 1.1,
    "targetWorldWidth": 27.14,
    "targetWorldHeight": 55,
    "adultHeightRatio": 0.393,
    "sourcePath": "assets/v3/literary-keepsakes-a/desert.png",
    "sourceSize": {
      "w": 112,
      "h": 227
    },
    "confidence": "medium",
    "notes": "Visually inspected actual cropped silhouette; preserve aspect ratio and validate beside a standing adult in the approved projection."
  },
  "lit_concrete": {
    "targetW": 1.1288,
    "targetH": 1.48,
    "targetWorldWidth": 56.44,
    "targetWorldHeight": 74,
    "adultHeightRatio": 0.529,
    "sourcePath": "assets/v3/literary-keepsakes-a/concrete.png",
    "sourceSize": {
      "w": 180,
      "h": 236
    },
    "confidence": "medium",
    "notes": "Visually inspected actual cropped silhouette; preserve aspect ratio and validate beside a standing adult in the approved projection."
  },
  "lit_openroad": {
    "targetW": 1.0354,
    "targetH": 1.3,
    "targetWorldWidth": 51.77,
    "targetWorldHeight": 65,
    "adultHeightRatio": 0.464,
    "sourcePath": "assets/v3/literary-keepsakes-a/openroad.png",
    "sourceSize": {
      "w": 184,
      "h": 231
    },
    "confidence": "medium",
    "notes": "Artwork resembles a full standing jukebox, but content explicitly specifies tabletop; 0.46 adult miniaturizes it honestly."
  },
  "lit_university": {
    "targetW": 1.9712,
    "targetH": 1.52,
    "targetWorldWidth": 98.56,
    "targetWorldHeight": 76,
    "adultHeightRatio": 0.543,
    "sourcePath": "assets/v3/literary-keepsakes-a/university.png",
    "sourceSize": {
      "w": 249,
      "h": 192
    },
    "confidence": "medium",
    "notes": "Plain standalone desk without bundled high chair: height 0.54 adult, including projected tabletop depth."
  },
  "lit_wilderness": {
    "targetW": 0.4872,
    "targetH": 0.58,
    "targetWorldWidth": 24.36,
    "targetWorldHeight": 29,
    "adultHeightRatio": 0.207,
    "sourcePath": "assets/v3/literary-keepsakes-a/wilderness.png",
    "sourceSize": {
      "w": 168,
      "h": 200
    },
    "confidence": "medium",
    "notes": "Handheld camping flask."
  },
  "lit_milltown": {
    "targetW": 2.8986,
    "targetH": 2.3,
    "targetWorldWidth": 144.93,
    "targetWorldHeight": 115,
    "adultHeightRatio": 0.821,
    "sourcePath": "assets/v3/literary-keepsakes-b/milltown.png",
    "sourceSize": {
      "w": 276,
      "h": 219
    },
    "confidence": "medium",
    "notes": "Table includes four chairs, flowers and pen: total 0.82 adult; table edge itself is lower."
  },
  "lit_paris": {
    "targetW": 2.0046,
    "targetH": 2.28,
    "targetWorldWidth": 100.23,
    "targetWorldHeight": 114,
    "adultHeightRatio": 0.814,
    "sourcePath": "assets/v3/literary-keepsakes-b/paris.png",
    "sourceSize": {
      "w": 233,
      "h": 265
    },
    "confidence": "medium",
    "notes": "Writing desk includes lamp, flowers and stool: total 0.81 adult; do not use tabletop-only rule for full silhouette."
  },
  "lit_country": {
    "targetW": 2.739,
    "targetH": 2.08,
    "targetWorldWidth": 136.95,
    "targetWorldHeight": 104,
    "adultHeightRatio": 0.743,
    "sourcePath": "assets/v3/literary-keepsakes-b/country.png",
    "sourceSize": {
      "w": 266,
      "h": 202
    },
    "confidence": "medium",
    "notes": "Two separate-sized sitting chairs bundled in one raster; width covers two chairs and gap."
  },
  "lit_manor": {
    "targetW": 0.6948,
    "targetH": 0.62,
    "targetWorldWidth": 34.74,
    "targetWorldHeight": 31,
    "adultHeightRatio": 0.221,
    "sourcePath": "assets/v3/literary-keepsakes-b/manor.png",
    "sourceSize": {
      "w": 232,
      "h": 207
    },
    "confidence": "medium",
    "notes": "Open glove box; use tabletop placement surface rather than pretending a cabinet."
  },
  "lit_sanatorium": {
    "targetW": 2.2296,
    "targetH": 2.1,
    "targetWorldWidth": 111.48,
    "targetWorldHeight": 105,
    "adultHeightRatio": 0.75,
    "sourcePath": "assets/v3/literary-keepsakes-b/sanatorium.png",
    "sourceSize": {
      "w": 258,
      "h": 243
    },
    "confidence": "medium",
    "notes": "Reclining chair includes projected footrest; 0.75 adult silhouette height, broad floor extent."
  },
  "lit_venice": {
    "targetW": 1.6062,
    "targetH": 2.16,
    "targetWorldWidth": 80.31,
    "targetWorldHeight": 108,
    "adultHeightRatio": 0.771,
    "sourcePath": "assets/v3/literary-keepsakes-b/venice.png",
    "sourceSize": {
      "w": 232,
      "h": 312
    },
    "confidence": "medium",
    "notes": "Wall-mounted glass case; crop contains stray pixels above the actual case. Clean source crop before final alpha-bound calibration."
  },
  "lit_island": {
    "targetW": 2.1072,
    "targetH": 2.68,
    "targetWorldWidth": 105.36,
    "targetWorldHeight": 134,
    "adultHeightRatio": 0.957,
    "sourcePath": "assets/v3/literary-keepsakes-b/island.png",
    "sourceSize": {
      "w": 217,
      "h": 276
    },
    "confidence": "medium",
    "notes": "Canvas on a full easel; larger than a small wall photograph, near adult height."
  },
  "lit_caribbean": {
    "targetW": 0.8852,
    "targetH": 0.7,
    "targetWorldWidth": 44.26,
    "targetWorldHeight": 35,
    "adultHeightRatio": 0.25,
    "sourcePath": "assets/v3/literary-keepsakes-b/caribbean.png",
    "sourceSize": {
      "w": 258,
      "h": 204
    },
    "confidence": "medium",
    "notes": "Coiled fishing rope and floats; low ground or tabletop bundle, not a person-sized rope tower."
  },
  "lit_festival": {
    "targetW": 0.94,
    "targetH": 1.86,
    "targetWorldWidth": 47.0,
    "targetWorldHeight": 93,
    "adultHeightRatio": 0.664,
    "sourcePath": "assets/v3/literary-keepsakes-b/festival.png",
    "sourceSize": {
      "w": 141,
      "h": 279
    },
    "confidence": "medium",
    "notes": "Visually inspected actual cropped silhouette; preserve aspect ratio and validate beside a standing adult in the approved projection."
  },
  "lit_manhattan": {
    "targetW": 0.5318,
    "targetH": 0.52,
    "targetWorldWidth": 26.59,
    "targetWorldHeight": 26,
    "adultHeightRatio": 0.186,
    "sourcePath": "assets/v3/literary-keepsakes-b/manhattan.png",
    "sourceSize": {
      "w": 224,
      "h": 219
    },
    "confidence": "medium",
    "notes": "Small pair of mittens; must not be adult-height equipment."
  },
  "lit_newfoundland": {
    "targetW": 2.24,
    "targetH": 2.52,
    "targetWorldWidth": 112.0,
    "targetWorldHeight": 126,
    "adultHeightRatio": 0.9,
    "sourcePath": "assets/v3/literary-keepsakes-b/newfoundland.png",
    "sourceSize": {
      "w": 232,
      "h": 261
    },
    "confidence": "medium",
    "notes": "Small working press on its own base; requires a taller silhouette than a handheld keepsake."
  },
  "lit_wyoming": {
    "targetW": 0.9102,
    "targetH": 1.1,
    "targetWorldWidth": 45.51,
    "targetWorldHeight": 55,
    "adultHeightRatio": 0.393,
    "sourcePath": "assets/v3/literary-keepsakes-b/wyoming.png",
    "sourceSize": {
      "w": 187,
      "h": 226
    },
    "confidence": "medium",
    "notes": "Visually inspected actual cropped silhouette; preserve aspect ratio and validate beside a standing adult in the approved projection."
  },
  "lit_ashenroad": {
    "targetW": 0.9618,
    "targetH": 1.3,
    "targetWorldWidth": 48.09,
    "targetWorldHeight": 65,
    "adultHeightRatio": 0.464,
    "sourcePath": "assets/v3/literary-keepsakes-b/ashenroad.png",
    "sourceSize": {
      "w": 182,
      "h": 246
    },
    "confidence": "medium",
    "notes": "Visually inspected actual cropped silhouette; preserve aspect ratio and validate beside a standing adult in the approved projection."
  },
  "lit_prague": {
    "targetW": 0.72,
    "targetH": 0.58,
    "targetWorldWidth": 36.0,
    "targetWorldHeight": 29,
    "adultHeightRatio": 0.207,
    "sourcePath": "assets/v3/literary-keepsakes-b/prague.png",
    "sourceSize": {
      "w": 283,
      "h": 228
    },
    "confidence": "medium",
    "notes": "Small photograph and sealed letter; stray neighboring fragment visible at far right must be cleaned before final acceptance."
  },
  "lit_lisbon": {
    "targetW": 2.4282,
    "targetH": 2.06,
    "targetWorldWidth": 121.41,
    "targetWorldHeight": 103,
    "adultHeightRatio": 0.736,
    "sourcePath": "assets/v3/literary-keepsakes-b/lisbon.png",
    "sourceSize": {
      "w": 277,
      "h": 235
    },
    "confidence": "medium",
    "notes": "Desk includes vase, ink and tall quill; table body should be about half an adult, total 0.74."
  },
  "lit_suffolk": {
    "targetW": 0.6522,
    "targetH": 0.72,
    "targetWorldWidth": 32.61,
    "targetWorldHeight": 36,
    "adultHeightRatio": 0.257,
    "sourcePath": "assets/v3/literary-keepsakes-b/suffolk.png",
    "sourceSize": {
      "w": 221,
      "h": 244
    },
    "confidence": "medium",
    "notes": "Small tabletop glass display dome."
  }
};
