import { redirect } from 'next/navigation'

/**
 * /admin root redirects to /admin/login.
 * The middleware will redirect authenticated users to /admin/products.
 */
export default function AdminRootPage() {
  redirect('/admin/login')
}
