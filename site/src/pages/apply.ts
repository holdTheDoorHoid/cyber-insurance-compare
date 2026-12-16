import '../shared/base.css'
import { mountLayout } from '../shared/layout'
const main = mountLayout('apply.html')
main.innerHTML = `<h1>Answer once</h1>
<p>This page is being built. It will let you answer the common cyber insurance application questions one time,
then fill in each insurer's official application form in your own browser. Nothing you type will be sent anywhere.</p>
<p>In the meantime, see <a href="compare.html">Compare providers</a> for each provider's public application forms.</p>`
