    </main>
  </div>
</div>

<div class="toast-container position-fixed bottom-0 end-0 p-3" id="bn-toast-container"></div>

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>

<!-- Animation stack: plain (non-module) scripts so their globals exist
     before main.js (a deferred module script) runs. -->
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollToPlugin.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/animejs@3.2.2/lib/anime.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.4/dist/chart.umd.js"></script>

<!--
  main.js boots the SPA router (public/assets/ts/router.ts), which reads
  data-bn-page off #bn-main-content, dynamically imports the matching
  compiled module (dashboard.js, pedidos.js, ...), and takes over all
  subsequent sidebar navigation without a full page reload.
-->
<script type="module" src="/assets/js/main.js"></script>

</body>
</html>
