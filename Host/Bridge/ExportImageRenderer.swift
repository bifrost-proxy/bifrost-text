import AppKit
import WebKit

final class ExportImageRenderer: NSObject, WKNavigationDelegate {
    private var view:WKWebView?
    private var reply:((Result<Data,Error>) -> Void)?
    private var scale:Double=1
    private var jpeg=false
    private let width:Double=960
    func start(_ checkedHTML:String, scale:Double,jpeg:Bool, completion:@escaping (Result<Data,Error>)->Void) {
        self.scale=scale
        self.jpeg=jpeg
        reply=completion
        let cfg=WKWebViewConfiguration()
        cfg.websiteDataStore = .nonPersistent()
        cfg.defaultWebpagePreferences.allowsContentJavaScript = false
        if #available(macOS 14.0, *) { cfg.preferences.inactiveSchedulingPolicy = .none }
        OfflinePolicy.installBlocker(in:cfg) { [weak self] error in
            guard let self,self.reply != nil else {return}
            guard error==nil else {self.finish(.failure(DocumentExport.Failure.render));return}
            let web=WKWebView(frame:NSRect(x:0,y:0,width:self.width,height:760),configuration:cfg)
            self.view=web
            web.navigationDelegate=self
            web.loadHTMLString(checkedHTML,baseURL:nil)
        }
        DispatchQueue.main.asyncAfter(deadline:.now()+20) { [weak self] in
            self?.finish(.failure(DocumentExport.Failure.render))
        }
    }
    func webView(_ web:WKWebView,decidePolicyFor action:WKNavigationAction,decisionHandler:@escaping (WKNavigationActionPolicy)->Void) {
        let shouldAllow=action.targetFrame?.isMainFrame==true && action.request.url?.absoluteString=="about:blank"
        decisionHandler(shouldAllow ? .allow:.cancel)
    }
    func webView(_ web:WKWebView,didFail navigation:WKNavigation!,withError error:Error) {finish(.failure(error))}
    func webView(_ web:WKWebView,didFailProvisionalNavigation navigation:WKNavigation!,withError error:Error) {finish(.failure(error))}
    func webView(_ web:WKWebView, didFinish navigation:WKNavigation!) {
        let measure="Math.ceil(Math.max(document.body.scrollHeight, document.documentElement.scrollHeight))"
        web.evaluateJavaScript(measure) { [weak self,weak web] value,error in
            guard let self,let web,self.reply != nil else {return}
            guard error==nil,let pixels=value as? NSNumber else {self.finish(.failure(DocumentExport.Failure.render));return}
            let height=pixels.doubleValue
            // Cap both dimensions and total pixel area before allocating a bitmap.
            guard (1...10_000).contains(height),height*self.width*self.scale*self.scale<=16_000_000 else {
                self.finish(.failure(DocumentExport.Failure.invalid));return
            }
            web.frame=NSRect(x:0,y:0,width:self.width,height:height)
            let config=WKSnapshotConfiguration()
            config.rect=web.bounds
            config.snapshotWidth=NSNumber(value:self.width*self.scale)
            config.afterScreenUpdates=false
            web.takeSnapshot(with:config) { [weak self] image,error in
                guard let self else {return}
                if let error {self.finish(.failure(error));return}
                guard let tiff=image?.tiffRepresentation,let bitmap=NSBitmapImageRep(data:tiff),
                      let png=bitmap.representation(using:self.jpeg ? .jpeg:.png,properties:self.jpeg ? [.compressionFactor:0.9]:[:]),!png.isEmpty else {
                    self.finish(.failure(DocumentExport.Failure.render));return
                }
                self.finish(.success(png))
            }
        }
    }
    private func finish(_ result:Result<Data,Error>) {
        let callback=reply;reply=nil
        view?.navigationDelegate=nil;view=nil
        callback?(result)
    }
}
