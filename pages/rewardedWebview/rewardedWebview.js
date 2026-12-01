const AD_CONFIG = {
    rewarded: {
        type: 100011056,
        unitId: 100181012,
    },
    interstitial: {
        type: 100033847,
        unitId: 100181013,
    },
    baseUrl: 'https://letmetryai.cn/'
};

Page({
    data: {
        webviewUrl: ''
    },
    onLoad: function (options) {
        console.log(options);
        const target = options.target;
        console.log('rewardedWebview target:', target);

        if (options.flow === 'rewarded') {
            this.showRewardedVideo(target);
        } else {
            this.setData({
                webviewUrl: `${AD_CONFIG.baseUrl}${target}`
            });

            if (options.showAd === 'true') {
                this.showInterstitialAd();
            }
        }
    },

    // target 可能自带 query（如 ?channel=xx&utm_source=ks），拼接 finishedAd 前须选分隔符，避免双 ? 丢参数
    buildTargetUrl(target, finishedAd) {
        const sep = target && target.indexOf('?') >= 0 ? '&' : '?';
        return `${AD_CONFIG.baseUrl}${target}${sep}finishedAd=${finishedAd}`;
    },

    showRewardedVideo(target) {
        const rewardedVideoAd = ks.createRewardedVideoAd({
            type: AD_CONFIG.rewarded.type,
            unitId: AD_CONFIG.rewarded.unitId,
        });

        rewardedVideoAd.onLoad(() => {
            console.log('onLoad event emit');

        });

        rewardedVideoAd.onError(({ errCode }) => {
            console.log('onError event emit', errCode);

            this.setData({
                webviewUrl: this.buildTargetUrl(target, 'false')
            });
        });

        rewardedVideoAd.onClose(({ isEnded }) => {
            console.log('onClose event emit', isEnded);
            if (isEnded) {
                console.log('有人看完广告');

                this.setData({
                    webviewUrl: this.buildTargetUrl(target, 'true')
                });
            } else {
                console.log('有人没看完广告');

                this.setData({
                    webviewUrl: this.buildTargetUrl(target, 'false')
                });
            }
        });

        rewardedVideoAd.show()
            .catch(() => {
                rewardedVideoAd.load()
                    .then(() => rewardedVideoAd.show())
                    .catch(err => {
                        console.log('激励视频广告显示失败', err);
                        
                    });
            });
    },

    showInterstitialAd() {
        const interstitialAd = ks.createInterstitialAd({
            type: AD_CONFIG.interstitial.type,
            unitId: AD_CONFIG.interstitial.unitId,
        });

        interstitialAd.onLoad(() => {
            console.log('插屏广告已加载');
            interstitialAd.show().catch(err => {
                console.log('插屏广告展示失败', err);
            });
        });

        interstitialAd.onError((res) => {
            console.log('插屏广告出错', res);
        });

        interstitialAd.onClose(() => {
            console.log('插屏广告已关闭');
        });

        interstitialAd.load().catch(err => {
            console.log('插屏广告加载失败', err);
        });
    }
})