import '../shared/base.css'
import '../apply/apply.css'
import { mountLayout } from '../shared/layout'
import { mountApply } from '../apply/ui'

mountApply(mountLayout('apply.html'))
