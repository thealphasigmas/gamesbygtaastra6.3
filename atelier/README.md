# Atelier V2

Use Node 22.12+ and npm ci. Start the dev server with npm run dev, or use npm run build and serve dist at the site root.

The eleven default product models in public/models are authored in Three.js. Regenerate them using npm run models, then run node check.mjs to load each exported asset. Node canvas supplies textures for the exporter. Lettering may differ with local fonts.

WebGL 2 uses studio HDR illumination, direct lights, real-time shadows and the GLB default for each category. The same geometry builders provide immediate previews during loading and generate custom variants. A canvas rasterizer handles devices without WebGL 2 with simplified lighting and materials. The camera button downloads the current view as a transparent PNG. Saved designs use browser local storage and export to JSON.

The brand links are design references only. Prices are demo estimates in INR. Reference photos and lighting attribution are in public/photos/credits.json and public/lighting-credit.txt.

## V3
The watch runs on local device time, including the date and small seconds. Measurements are sample specifications for the concept products. They are unsuitable for ordering or determining fit.

Try on supports live hand landmarks or manual placement on a photo. Tracking runs locally with MediaPipe Tasks Vision and the hand landmark model. Room preview includes optional immersive WebXR hit testing on compatible devices. Camera access requires HTTPS or localhost. No camera images are sent to a server.

MediaPipe source https://github.com/google-ai-edge/mediapipe
Hand landmark asset https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task

Open /#kitchen for the room planner. Room shows cutaway walls while orbiting. Top view hides the ceiling. Kitchen only isolates cabinetry. The room is a separate runtime model so the kitchen GLB and its dimensions remain cabinet-specific.

## V4 collection
Use the Studios grid or direct links #watch, #pc, #shades and #scent. The contact action in main.jsx opens the THE SIGMAS Pinterest profile. The reference list is in photo-references.json. Visual references do not imply endorsement or manufacturer specifications.

Sunglasses try-on uses local face landmark processing with MediaPipe. No camera footage is saved or uploaded. Face model source https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task
