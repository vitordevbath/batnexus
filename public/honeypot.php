<?php
/**
 * Reached only via trap.php after a honeypot route is probed. No auth
 * check, no text, no explanation, no way back — the silence is
 * intentional. Pure canvas 2D, zero external libraries, so it runs
 * with no build step and no dependency on anything else in the app.
 */
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>BatNexus</title>
<style>
  html, body {
    margin: 0;
    padding: 0;
    width: 100%;
    height: 100%;
    background: #000000;
    overflow: hidden;
  }
  canvas {
    display: block;
  }
</style>
</head>
<body>
<canvas id="bn-honeypot-canvas"></canvas>
<script>
(function () {
    'use strict';

    var canvas = document.getElementById('bn-honeypot-canvas');
    var ctx = canvas.getContext('2d');

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    // ---------------------------------------------------------------
    // Small math helpers
    // ---------------------------------------------------------------
    function clamp01(x) {
        return Math.max(0, Math.min(1, x));
    }
    function smoothstep(t) {
        t = clamp01(t);
        return t * t * (3 - 2 * t);
    }
    function randRange(min, max) {
        return min + Math.random() * (max - min);
    }

    // ---------------------------------------------------------------
    // Phase 1 — bats (0s to BATS_MS)
    // ---------------------------------------------------------------
    var BAT_COUNT = 12;
    var bats = [];

    function createBat(spreadAcrossScreen) {
        return {
            x: spreadAcrossScreen ? randRange(-100, canvas.width) : -60,
            y: randRange(canvas.height * 0.15, canvas.height * 0.75),
            speed: randRange(1.5, 3.5),
            amplitude: randRange(15, 45),
            freq: randRange(0.02, 0.05),
            phase: randRange(0, Math.PI * 2),
            size: randRange(14, 26),
            alpha: randRange(0.3, 1.0),
            frame: 0,
            frameTimerMs: 0
        };
    }

    function resetBatsIfNeeded() {
        bats.length = 0;
        for (var i = 0; i < BAT_COUNT; i++) {
            bats.push(createBat(true));
        }
    }
    resetBatsIfNeeded();

    function updateBats(dtMs) {
        for (var i = 0; i < bats.length; i++) {
            var bat = bats[i];
            bat.x += bat.speed;
            bat.frameTimerMs += dtMs;
            if (bat.frameTimerMs > 120) {
                bat.frameTimerMs = 0;
                bat.frame = (bat.frame + 1) % 3;
            }
            if (bat.x - bat.size > canvas.width + 60) {
                var fresh = createBat(false);
                fresh.x = -60;
                bats[i] = fresh;
            }
        }
    }

    function drawBat(bat, elapsedMs) {
        var yOffset = Math.sin(elapsedMs * bat.freq * 0.05 + bat.phase) * bat.amplitude;
        var x = bat.x;
        var y = bat.y + yOffset;
        var s = bat.size;

        var wingLift;
        if (bat.frame === 0) {
            wingLift = -s * 0.6;
        } else if (bat.frame === 1) {
            wingLift = 0;
        } else {
            wingLift = s * 0.6;
        }

        ctx.save();
        ctx.globalAlpha = bat.alpha;
        ctx.strokeStyle = '#ffffff';
        ctx.fillStyle = '#ffffff';
        ctx.lineWidth = Math.max(1, s * 0.08);
        ctx.lineCap = 'round';

        // body
        ctx.beginPath();
        ctx.ellipse(x, y, s * 0.32, s * 0.2, 0, 0, Math.PI * 2);
        ctx.fill();

        var wingSpan = s * 1.15;

        // left wing (two strokes per side, echoing the /\ -- \/ silhouette)
        ctx.beginPath();
        ctx.moveTo(x - s * 0.28, y);
        ctx.lineTo(x - wingSpan, y + wingLift);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x - s * 0.14, y - s * 0.05);
        ctx.lineTo(x - wingSpan * 0.6, y + wingLift * 0.6);
        ctx.stroke();

        // right wing (mirrored)
        ctx.beginPath();
        ctx.moveTo(x + s * 0.28, y);
        ctx.lineTo(x + wingSpan, y + wingLift);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x + s * 0.14, y - s * 0.05);
        ctx.lineTo(x + wingSpan * 0.6, y + wingLift * 0.6);
        ctx.stroke();

        // ears
        ctx.beginPath();
        ctx.moveTo(x - s * 0.12, y - s * 0.18);
        ctx.lineTo(x - s * 0.2, y - s * 0.4);
        ctx.moveTo(x + s * 0.12, y - s * 0.18);
        ctx.lineTo(x + s * 0.2, y - s * 0.4);
        ctx.stroke();

        ctx.restore();
    }

    function drawBatsPhase(elapsedMs, dtMs) {
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        updateBats(dtMs);
        for (var i = 0; i < bats.length; i++) {
            drawBat(bats[i], elapsedMs);
        }
    }

    // ---------------------------------------------------------------
    // Phase 2 — eye of providence (EYE_MS long, local time t in seconds)
    // ---------------------------------------------------------------
    var RAY_COUNT = 16;
    var RAY_LENGTHS = [];
    for (var r = 0; r < RAY_COUNT; r++) {
        RAY_LENGTHS.push(randRange(80, 140));
    }

    function getPyramidGeometry() {
        var cx = canvas.width / 2;
        var cy = canvas.height / 2;
        var height = Math.min(canvas.width, canvas.height) * 0.32;
        var width = height * 1.15;
        var baseY = cy + height * 0.42;
        var apexY = baseY - height;

        var gap = height * 0.12;
        var capHeight = height * 0.3;
        var capWidth = width * 0.42;
        var capBaseY = apexY - gap;
        var capApexY = capBaseY - capHeight;
        var capCenterY = (capBaseY + capApexY) / 2;

        return {
            cx: cx,
            baseY: baseY,
            apexY: apexY,
            width: width,
            height: height,
            capBaseY: capBaseY,
            capApexY: capApexY,
            capWidth: capWidth,
            capHeight: capHeight,
            capCenterY: capCenterY
        };
    }

    function drawPyramidBody(geo) {
        var leftX = geo.cx - geo.width / 2;
        var rightX = geo.cx + geo.width / 2;

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.moveTo(geo.cx, geo.apexY);
        ctx.lineTo(rightX, geo.baseY);
        ctx.lineTo(leftX, geo.baseY);
        ctx.closePath();
        ctx.stroke();

        var rows = 10;
        for (var i = 1; i < rows; i++) {
            var rowT = i / rows;
            var y = geo.apexY + (geo.baseY - geo.apexY) * rowT;
            var halfWidth = (geo.width / 2) * rowT;
            ctx.beginPath();
            ctx.moveTo(geo.cx - halfWidth, y);
            ctx.lineTo(geo.cx + halfWidth, y);
            ctx.stroke();
        }
    }

    function drawCapstoneTriangle(geo) {
        var halfW = geo.capWidth / 2;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(geo.cx, geo.capApexY);
        ctx.lineTo(geo.cx + halfW, geo.capBaseY);
        ctx.lineTo(geo.cx - halfW, geo.capBaseY);
        ctx.closePath();
        ctx.stroke();
    }

    /**
     * Choreography (t in seconds, local to the eye phase):
     *   0      closed (flat line)
     *   0-2    opens
     *   2      fully open, rays appear
     *   3-4    iris left
     *   4-5    iris back to center
     *   5-6    iris right
     *   6-7    iris back to center
     *   7-8    rays intensify
     *   8      fast blink (~200ms)
     *   8-10   closes slowly
     *   10-12  pyramid only, no eye
     */
    function getEyeState(t) {
        var openness;
        if (t < 2) {
            openness = smoothstep(t / 2);
        } else if (t < 8) {
            openness = 1;
        } else if (t < 8.2) {
            var bt = (t - 8) / 0.2;
            openness = bt < 0.5 ? 1 - smoothstep(bt / 0.5) : smoothstep((bt - 0.5) / 0.5);
        } else if (t < 10) {
            openness = 1 - smoothstep((t - 8.2) / (10 - 8.2));
        } else {
            openness = 0;
        }

        var irisX;
        if (t < 3) {
            irisX = 0;
        } else if (t < 4) {
            irisX = -smoothstep(t - 3);
        } else if (t < 5) {
            irisX = -1 + smoothstep(t - 4);
        } else if (t < 6) {
            irisX = smoothstep(t - 5);
        } else if (t < 7) {
            irisX = 1 - smoothstep(t - 6);
        } else {
            irisX = 0;
        }

        var rayAlpha = 0;
        if (t >= 2) {
            var rayBase = 0.2 + 0.2 * (1 + Math.sin(t * 2));
            var rayIntensify = 0;
            if (t >= 7 && t < 8) {
                rayIntensify = smoothstep(t - 7) * 0.3;
            } else if (t >= 8 && t < 10) {
                rayIntensify = 0.3 * (1 - smoothstep((t - 8) / 2));
            }
            rayAlpha = clamp01((rayBase + rayIntensify) * openness);
        }

        return { openness: openness, irisX: irisX, rayAlpha: rayAlpha };
    }

    function drawRays(cx, cy, alpha) {
        if (alpha <= 0.01) {
            return;
        }
        ctx.save();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 0.5;
        ctx.globalAlpha = alpha;
        for (var i = 0; i < RAY_COUNT; i++) {
            var angle = (i / RAY_COUNT) * Math.PI * 2;
            var len = RAY_LENGTHS[i];
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(angle) * 20, cy + Math.sin(angle) * 20);
            ctx.lineTo(cx + Math.cos(angle) * len, cy + Math.sin(angle) * len);
            ctx.stroke();
        }
        ctx.restore();
    }

    function drawEye(cx, cy, width, maxHeight, state) {
        var halfW = width / 2;
        var halfH = (maxHeight / 2) * state.openness;

        ctx.save();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;

        // Almond outline via two quadratic curves (top lid, bottom lid)
        ctx.beginPath();
        ctx.moveTo(cx - halfW, cy);
        ctx.quadraticCurveTo(cx, cy - halfH * 1.6, cx + halfW, cy);
        ctx.quadraticCurveTo(cx, cy + halfH * 1.6, cx - halfW, cy);
        ctx.closePath();
        ctx.stroke();

        if (state.openness > 0.05) {
            ctx.save();
            ctx.beginPath();
            ctx.rect(cx - halfW, cy - halfH * 1.6, width, halfH * 3.2);
            ctx.clip();

            var irisRadius = Math.min(halfW, maxHeight / 2) * 0.55;
            var irisCx = cx + state.irisX * (halfW - irisRadius) * 0.8;
            var irisCy = cy;

            ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
            ctx.lineWidth = 0.5;
            var spokes = 24;
            for (var i = 0; i < spokes; i++) {
                var angle = (i / spokes) * Math.PI * 2;
                ctx.beginPath();
                ctx.moveTo(irisCx + Math.cos(angle) * irisRadius * 0.3, irisCy + Math.sin(angle) * irisRadius * 0.3);
                ctx.lineTo(irisCx + Math.cos(angle) * irisRadius, irisCy + Math.sin(angle) * irisRadius);
                ctx.stroke();
            }

            ctx.beginPath();
            ctx.arc(irisCx, irisCy, irisRadius, 0, Math.PI * 2);
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1;
            ctx.stroke();

            // pupil (a void) + glint
            ctx.fillStyle = '#000000';
            ctx.beginPath();
            ctx.arc(irisCx, irisCy, irisRadius * 0.4, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(irisCx - irisRadius * 0.15, irisCy - irisRadius * 0.15, irisRadius * 0.12, 0, Math.PI * 2);
            ctx.fill();

            ctx.restore();
        }

        ctx.restore();
    }

    function drawEyePhase(localT) {
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        var geo = getPyramidGeometry();
        drawPyramidBody(geo);
        drawCapstoneTriangle(geo);

        if (localT < 10) {
            var state = getEyeState(localT);
            drawRays(geo.cx, geo.capCenterY, state.rayAlpha);
            drawEye(geo.cx, geo.capCenterY, geo.capWidth * 0.85, geo.capHeight * 0.7, state);
        }
    }

    // ---------------------------------------------------------------
    // Master timeline: bats (8s) -> eye (12s) -> fade to black (2s) -> redirect
    // ---------------------------------------------------------------
    var BATS_MS = 8000;
    var EYE_MS = 12000;
    var FADE_MS = 2000;
    var TOTAL_MS = BATS_MS + EYE_MS + FADE_MS;

    var startTime = null;
    var lastFrameTime = null;
    var redirected = false;

    function frame(now) {
        if (startTime === null) {
            startTime = now;
            lastFrameTime = now;
        }
        var dtMs = now - lastFrameTime;
        lastFrameTime = now;
        var elapsedMs = now - startTime;

        if (elapsedMs < BATS_MS) {
            drawBatsPhase(elapsedMs, dtMs);
        } else if (elapsedMs < BATS_MS + EYE_MS) {
            drawEyePhase((elapsedMs - BATS_MS) / 1000);
        } else if (elapsedMs < TOTAL_MS) {
            drawEyePhase(EYE_MS / 1000);
            var fadeT = (elapsedMs - BATS_MS - EYE_MS) / FADE_MS;
            ctx.fillStyle = 'rgba(0, 0, 0, ' + clamp01(fadeT) + ')';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        } else {
            if (!redirected) {
                redirected = true;
                window.location.href = 'index.php';
            }
            return;
        }

        window.requestAnimationFrame(frame);
    }

    window.requestAnimationFrame(frame);
})();
</script>
</body>
</html>
