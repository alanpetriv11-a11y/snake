class AdManager {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.adDisplayContainer = null;
        this.adsLoader = null;
        this.adsManager = null;
        this.isInitialized = false;
        
        this.testAdTagUrl = 'https://pubads.g.doubleclick.net/gampad/ads?sz=640x480&iu=/124319096/external/single_ad_samples&ciu_szs=300x250&impl=s&gdfp_req=1&env=vp&output=vast&unviewed_position_start=1&cust_params=deployment%3Ddevsite%26sample_ct%3Dlinear&correlator=';
    }

    init() {
        if (this.isInitialized) return;
        
        this.adDisplayContainer = new google.ima.AdDisplayContainer(this.container);
        
        this.adsLoader = new google.ima.AdsLoader(this.adDisplayContainer);
        
        this.adsLoader.addEventListener(
            google.ima.AdsManagerLoadedEvent.Type.ADS_MANAGER_LOADED,
            (e) => this.onAdsManagerLoaded(e),
            false
        );
        this.adsLoader.addEventListener(
            google.ima.AdErrorEvent.Type.AD_ERROR,
            (e) => this.onAdError(e),
            false
        );

        this.isInitialized = true;
    }

    onAdsManagerLoaded(adsManagerLoadedEvent) {
        const adsRenderingSettings = new google.ima.AdsRenderingSettings();
        adsRenderingSettings.restoreCustomPlaybackStateOnAdBreakComplete = true;
        
        this.adsManager = adsManagerLoadedEvent.getAdsManager(
            document.createElement('video'), 
            adsRenderingSettings
        );

        this.adsManager.addEventListener(google.ima.AdErrorEvent.Type.AD_ERROR, (e) => this.onAdError(e));
        this.adsManager.addEventListener(google.ima.AdEvent.Type.CONTENT_PAUSE_REQUESTED, () => {});
        this.adsManager.addEventListener(google.ima.AdEvent.Type.CONTENT_RESUME_REQUESTED, () => this.onAdFinished());
        this.adsManager.addEventListener(google.ima.AdEvent.Type.ALL_ADS_COMPLETED, () => this.onAdFinished());
        
        this.adsManager.addEventListener(google.ima.AdEvent.Type.PAUSED, () => {
            window.dispatchEvent(new CustomEvent('adPaused'));
        });
        this.adsManager.addEventListener(google.ima.AdEvent.Type.RESUMED, () => {
            window.dispatchEvent(new CustomEvent('adResumed'));
        });

        try {
            this.adsManager.init(1280, 720, google.ima.ViewMode.NORMAL);
            this.adsManager.start();
        } catch (adError) {
            console.error('AdManager error:', adError);
            this.onAdFinished();
        }
    }

    onAdError(adErrorEvent) {
        console.warn('Ad error:', adErrorEvent.getError());
        if (this.adsManager) {
            this.adsManager.destroy();
        }
        this.onAdFinished();
    }

    onAdFinished() {
        if (this.adsManager) {
            this.adsManager.destroy();
            this.adsManager = null;
        }
        if (this.adsLoader) {
            this.adsLoader.contentComplete();
        }
        this.container.style.display = 'none';
        window.dispatchEvent(new CustomEvent('adResumed')); 
        if (this.resolvePromise) {
            this.resolvePromise();
            this.resolvePromise = null;
        }
    }

    resumeAd() {
        if (this.adsManager) {
            this.adsManager.resume();
        }
    }

    playAd() {
        return new Promise((resolve) => {
            this.resolvePromise = resolve;
            this.container.style.display = 'block';
            
            if (!this.adDisplayContainer) {
                this.init();
            }
            this.adDisplayContainer.initialize();

            const adsRequest = new google.ima.AdsRequest();
            adsRequest.adTagUrl = this.testAdTagUrl;
            adsRequest.linearAdSlotWidth = 1280;
            adsRequest.linearAdSlotHeight = 720;
            adsRequest.nonLinearAdSlotWidth = 1280;
            adsRequest.nonLinearAdSlotHeight = 720;

            this.adsLoader.requestAds(adsRequest);
        });
    }
}

window.AdManager = AdManager;
