import { useEffect, useRef, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import {
  ArrowDownRight,
  ArrowRight,
  BellRing,
  Check,
  CheckCircle2,
  ChefHat,
  ChevronDown,
  CircleHelp,
  Clock3,
  Copy,
  CreditCard,
  Download,
  ExternalLink,
  Flame,
  Globe2,
  Leaf,
  LayoutDashboard,
  CookingPot,
  LogOut,
  MapPin,
  Minus,
  Pencil,
  Phone,
  Plus,
  Printer,
  QrCode,
  ReceiptText,
  ShoppingBag,
  Star,
  Sparkles,
  Trash2,
  UserRound,
  UserPlus,
  UsersRound,
  Utensils,
  WalletCards,
  Wifi,
  X,
} from 'lucide-react'
import './App.css'

type MenuItem = {
  id: string
  name: string
  description: string
  price: number
  category: string
  image: string
  tag?: string
  available: boolean
}
type MenuDraft = {
  id?: string
  name: string
  description: string
  price: string
  category: string
  image: string
  tag: string
  vegetarianConfirmed: boolean
}
type TableConfig = { numbers: number[]; nextNumber: number }

type OrderStatus = 'Received' | 'Preparing' | 'Ready' | 'Served'
type Order = {
  id: string
  table: string
  items: { id: string; name: string; quantity: number; price: number }[]
  total: number
  status: OrderStatus
  time: string
  payment: string
  note?: string
  servedAt?: string
}

type StaffRequest = { id: string; table: string; reason: string; time: string }
type CartEntry = { item: MenuItem; quantity: number }
type Page = 'menu' | 'track' | 'group'
type WifiConfig = { ssid: string; password: string }
type GroupMemberDetails = { phone: string }
type GroupPaymentInfo = { table: string; member: string; phone: string; amount: number }
type GroupSession = { members: string[]; contributions: Record<string, number>; details?: Record<string, GroupMemberDetails> }
type GroupSessions = Record<string, GroupSession>
type EmployeeRole = 'Manager' | 'Kitchen' | 'Server'
type Employee = { id: string; name: string; role: EmployeeRole; active: boolean }

const money = (amount: number) => `NPR ${Math.round(amount).toLocaleString('en-IN')}`
const photo = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&q=85`
const pexelsPhoto = (id: number) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=800`
const commonsPhoto = (name: string) => `https://commons.wikimedia.org/wiki/Special:FilePath/${name}?width=800`
const menuCategories = ['Tea & coffee', 'Chatpate & snacks', 'Noodles', 'Sides & more']
const menuImagePresets = [
  { label: 'Tea', url: photo('photo-1576092768241-dec231879fc3') },
  { label: 'Coffee', url: pexelsPhoto(3000152) },
  { label: 'Snacks', url: photo('photo-1512621776951-a57141f2eefd') },
  { label: 'Gravy', url: pexelsPhoto(37485643) },
  { label: 'Noodles', url: photo('photo-1473093295043-cdd812d0e601') },
  { label: 'Soup', url: photo('photo-1547592180-85f173990554') },
  { label: 'Fries', url: pexelsPhoto(9328478) },
  { label: 'Salad', url: pexelsPhoto(6653876) },
]
const mapsUrl = 'https://maps.app.goo.gl/YNP6GGc11MXMy7bs7'
const storageKey = 'shambhavi-demo-state-v1'
const tableCountStorageKey = 'shambhavi-table-count-v1'
const tableConfigStorageKey = 'shambhavi-table-config-v2'
const menuStorageKey = 'shambhavi-menu-v5'
const localeStorageKey = 'shambhavi-locale-v1'
const wifiConfigStorageKey = 'shambhavi-wifi-config-v1'
const groupStorageKey = 'shambhavi-groups-v1'
const employeeStorageKey = 'shambhavi-employees-v1'
const defaultTableCount = 12
const maxTableCount = 999
const demoPasscode = 'shambhavi-2026'
const googleReviewUrl = ''

type Locale = 'en' | 'ne'
const uiText = {
  en: {
    guest: 'Guest', staff: 'Staff', menu: 'The menu', track: 'Your order', split: 'Split the bill',
    call: 'Call your server', add: 'Add', wifi: 'Free Wi-Fi', wifiCopied: 'Wi-Fi network name copied',
    review: 'Leave a Google review', copied: 'Google review link copied',
  },
  ne: {
    guest: 'अतिथि', staff: 'कर्मचारी', menu: 'मेनु', track: 'तपाईंको अर्डर', split: 'बिल बाँड्नुहोस्',
    call: 'सेवक बोलाउनुहोस्', add: 'थप्नुहोस्', wifi: 'नि:शुल्क Wi-Fi', wifiCopied: 'Wi-Fi नेटवर्क नाम कपि भयो',
    review: 'Google मा समीक्षा दिनुहोस्', copied: 'समीक्षा लिंक कपि भयो',
  },
} satisfies Record<Locale, Record<string, string>>

function getRequestedTable() {
  const value = new URLSearchParams(window.location.search).get('table')
  if (value === null) return null
  const requestedTable = Number(value)
  return Number.isSafeInteger(requestedTable) && requestedTable >= 1 && requestedTable <= maxTableCount ? requestedTable : null
}

function makeTableConfig(count: number): TableConfig {
  return { numbers: Array.from({ length: count }, (_, index) => index + 1), nextNumber: count + 1 }
}

function getNextAvailableTableNumber(config: TableConfig) {
  for (let number = config.nextNumber; number <= maxTableCount; number += 1) {
    if (config.numbers.indexOf(number) === -1) return number
  }
  return null
}

function loadTableConfig(): TableConfig {
  try {
    const savedConfig = localStorage.getItem(tableConfigStorageKey)
    if (savedConfig) {
      const parsed = JSON.parse(savedConfig) as { numbers?: unknown; nextNumber?: unknown }
      if (Array.isArray(parsed.numbers)) {
        const numbers = [...new Set(parsed.numbers.filter((number): number is number =>
          typeof number === 'number' && Number.isSafeInteger(number) && number >= 1 && number <= maxTableCount,
        ))].sort((a, b) => a - b)
        if (numbers.length) {
          const nextNumber = typeof parsed.nextNumber === 'number' && Number.isSafeInteger(parsed.nextNumber)
            ? Math.max(parsed.nextNumber, numbers[numbers.length - 1] + 1)
            : numbers[numbers.length - 1] + 1
          return { numbers, nextNumber }
        }
      }
    }
    const savedCount = Number(localStorage.getItem(tableCountStorageKey))
    const previousCount = Number.isSafeInteger(savedCount) && savedCount >= defaultTableCount && savedCount <= maxTableCount
      ? savedCount
      : defaultTableCount
    return makeTableConfig(Math.min(maxTableCount, Math.max(previousCount, getRequestedTable() ?? 8)))
  } catch {
    return makeTableConfig(Math.max(defaultTableCount, getRequestedTable() ?? 8))
  }
}

const menuSeed: MenuItem[] = [
  {
    id: 'tea', name: 'Milk tea', description: 'Sweet milk tea, brewed strong', price: 25,
    category: 'Tea & coffee', image: photo('photo-1576092768241-dec231879fc3'), tag: 'Local favorite', available: true,
  },
  {
    id: 'lemon-tea', name: 'Lemon tea', description: 'Refreshing black tea with fresh lemon', price: 25,
    category: 'Tea & coffee', image: pexelsPhoto(14261356), available: true,
  },
  {
    id: 'black-tea', name: 'Black tea', description: 'Plain, freshly brewed black tea', price: 20,
    category: 'Tea & coffee', image: photo('photo-1576092768241-dec231879fc3'), available: true,
  },
  {
    id: 'milk-coffee', name: 'Milk coffee', description: 'Hot coffee mixed with milk', price: 60,
    category: 'Tea & coffee', image: pexelsPhoto(3000152), available: true,
  },
  {
    id: 'black-coffee', name: 'Black coffee', description: 'Strong black coffee, no milk', price: 40,
    category: 'Tea & coffee', image: pexelsPhoto(6207297), available: true,
  },
  {
    id: 'chatpate', name: 'Chatpate', description: 'Tangy, crunchy street-style snack with a lively kick', price: 120,
    category: 'Chatpate & snacks', image: photo('photo-1512621776951-a57141f2eefd'), tag: 'Guest favorite', available: true,
  },
  {
    id: 'sukkha', name: 'Sukkha', description: 'Crisp fried snack from the chaat counter', price: 50,
    category: 'Chatpate & snacks', image: photo('photo-1512621776951-a57141f2eefd'), available: true,
  },
  {
    id: 'goro', name: 'Goro', description: 'Spiced chaat-style snack, lightly sweet and tangy', price: 50,
    category: 'Chatpate & snacks', image: photo('photo-1512621776951-a57141f2eefd'), available: true,
  },
  {
    id: 'paneer-sogha', name: 'Paneer sogha', description: 'Soft paneer pieces in a light onion gravy', price: 100,
    category: 'Chatpate & snacks', image: pexelsPhoto(37485643), available: true,
  },
  {
    id: 'thukpa-choffate', name: 'Thukpa choffate', description: 'Hot thukpa served with spiced choffate', price: 70,
    category: 'Chatpate & snacks', image: photo('photo-1547592180-85f173990554'), available: true,
  },
  {
    id: 'aalu-nimki', name: 'Aalu nimki', description: 'Crisp spiced potato patty, fried to a golden crunch', price: 70,
    category: 'Chatpate & snacks', image: pexelsPhoto(36870963), available: true,
  },
  {
    id: 'chowmein', name: 'Chow min', description: 'Stir-fried noodles tossed with fresh vegetables', price: 170,
    category: 'Noodles', image: photo('photo-1473093295043-cdd812d0e601'), tag: 'Guest favorite', available: true,
  },
  {
    id: 'aaloo-chowmin', name: 'Aata chowmin', description: 'Chow min with fluffy potato and vegetables', price: 190,
    category: 'Noodles', image: photo('photo-1473093295043-cdd812d0e601'), available: true,
  },
  {
    id: 'paneer-chowmin', name: 'Paneer chowmin', description: 'Chow min loaded with soft paneer cubes', price: 200,
    category: 'Noodles', image: photo('photo-1473093295043-cdd812d0e601'), available: true,
  },
  {
    id: 'kodo-chowmin', name: 'Kodo chowmin', description: 'Chow min with kodo (wheat) and vegetables', price: 200,
    category: 'Noodles', image: photo('photo-1473093295043-cdd812d0e601'), available: true,
  },
  {
    id: 'thukpa', name: 'Thukpa', description: 'A comforting noodle soup with fresh vegetables in a vegetarian broth', price: 80,
    category: 'Noodles', image: photo('photo-1547592180-85f173990554'), available: true,
  },
  {
    id: 'french-fries', name: 'French fries', description: 'Crisp golden fries, served hot', price: 140,
    category: 'Sides & more', image: pexelsPhoto(9328478), available: true,
  },
  {
    id: 'special-salad', name: 'Special salad', description: 'Fresh mixed greens with house dressing', price: 40,
    category: 'Sides & more', image: pexelsPhoto(6653876), available: true,
  },
  {
    id: 'aloo-khaja', name: 'Aloo khaja set', description: 'Crisp flaky khaja served with aloo side', price: 60,
    category: 'Sides & more', image: commonsPhoto('Khaja.jpg'), available: true,
  },
]

const seededOrders: Order[] = [
  { id: '1042', table: '03', items: [{ id: 'chowmein', name: 'Chow min', quantity: 2, price: 170 }, { id: 'chatpate', name: 'Chatpate', quantity: 1, price: 120 }], total: 460, status: 'Preparing', time: '2 min ago', payment: 'Cash' },
  { id: '1043', table: '11', items: [{ id: 'paneer-chowmin', name: 'Paneer chowmin', quantity: 1, price: 200 }, { id: 'tea', name: 'Milk tea', quantity: 2, price: 25 }], total: 250, status: 'Received', time: 'Just now', payment: 'Cash' },
  { id: '1041', table: '06', items: [{ id: 'thukpa', name: 'Thukpa', quantity: 1, price: 80 }], total: 80, status: 'Ready', time: '5 min ago', payment: 'Online demo' },
]

const initialRequests: StaffRequest[] = [
  { id: 'r1', table: '04', reason: 'Extra napkins', time: '1 min ago' },
]

function loadDemoState() {
  try {
    const saved = localStorage.getItem(storageKey)
    if (saved) {
      const state = JSON.parse(saved) as { orders: Order[]; requests: StaffRequest[] }
      const orders = state.orders.map((order) => ({
        ...order,
        items: order.items.map((item) => item.id === 'chowmein'
          ? { ...item, name: 'Chow min' }
          : item.id === 'paneer-chowmin' ? { ...item, name: 'Paneer chowmin' }
          : item.id === 'thukpa' ? { ...item, name: 'Thukpa' } : item),
      }))
      return { ...state, orders }
    }
  } catch {
    localStorage.removeItem(storageKey)
  }
  return { orders: seededOrders, requests: initialRequests }
}

function loadMenuItems(): MenuItem[] {
  try {
    const saved = localStorage.getItem(menuStorageKey)
    if (!saved) return menuSeed
    const parsed: unknown = JSON.parse(saved)
    if (Array.isArray(parsed) && parsed.every((item) => {
      if (typeof item !== 'object' || item === null) return false
      const candidate = item as Record<string, unknown>
      return ['id', 'name', 'description', 'category', 'image'].every((key) => typeof candidate[key] === 'string')
        && typeof candidate.price === 'number'
        && typeof candidate.available === 'boolean'
    })) return parsed as MenuItem[]
  } catch {
    localStorage.removeItem(menuStorageKey)
  }
  return menuSeed
}

function loadWifiConfig(): WifiConfig {
  try {
    const saved = localStorage.getItem(wifiConfigStorageKey)
    if (saved) {
      const parsed = JSON.parse(saved) as Partial<WifiConfig>
      if (typeof parsed.ssid === 'string' && typeof parsed.password === 'string') {
        return { ssid: parsed.ssid, password: parsed.password }
      }
    }
  } catch {
    localStorage.removeItem(wifiConfigStorageKey)
  }
  return { ssid: 'Shambhavi Guest', password: 'shambhavi2026' }
}

function loadGroupSessions(): GroupSessions {
  try {
    const saved = localStorage.getItem(groupStorageKey)
    if (!saved) return {}
    const parsed: unknown = JSON.parse(saved)
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return {}
    return Object.fromEntries(Object.entries(parsed).flatMap(([tableNumber, value]) => {
      if (typeof value !== 'object' || value === null || Array.isArray(value)) return []
      const session = value as Partial<GroupSession>
      if (!Array.isArray(session.members) || !session.members.every((member) => typeof member === 'string')) return []
      if (typeof session.contributions !== 'object' || session.contributions === null || Array.isArray(session.contributions)) return []
      const contributions = Object.fromEntries(Object.entries(session.contributions)
        .filter((entry): entry is [string, number] => typeof entry[1] === 'number' && Number.isFinite(entry[1]) && entry[1] >= 0))
      const details = typeof session.details === 'object' && session.details !== null
        ? Object.fromEntries(Object.entries(session.details).filter((entry): entry is [string, GroupMemberDetails] =>
          typeof entry[1] === 'object' && entry[1] !== null && 'phone' in entry[1] && typeof entry[1].phone === 'string',
        ))
        : {}
      return [[tableNumber, { members: session.members, contributions, details }]]
    }))
  } catch {
    localStorage.removeItem(groupStorageKey)
    return {}
  }
}

function getGroupPaymentInfo(): GroupPaymentInfo | null {
  const params = new URLSearchParams(window.location.search)
  if (!params.has('settlement')) return null
  const amount = Number(params.get('amount'))
  const member = params.get('member')?.trim() ?? ''
  const table = params.get('table') ?? ''
  if (!member || !Number.isSafeInteger(amount) || amount < 0 || !/^\d{1,3}$/.test(table)) return null
  return { table, member, phone: params.get('phone') ?? '', amount }
}

function loadEmployees(): Employee[] {
  try {
    const saved = localStorage.getItem(employeeStorageKey)
    if (!saved) return []
    const parsed: unknown = JSON.parse(saved)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((candidate): candidate is Employee => {
      if (typeof candidate !== 'object' || candidate === null) return false
      const employee = candidate as Record<string, unknown>
      return typeof employee.id === 'string'
        && typeof employee.name === 'string'
        && ['Manager', 'Kitchen', 'Server'].includes(String(employee.role))
        && typeof employee.active === 'boolean'
    }).slice(0, 5)
  } catch {
    localStorage.removeItem(employeeStorageKey)
    return []
  }
}

function App() {
  const [serviceDate] = useState(() => new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).toUpperCase())
  const [mode, setMode] = useState<'guest' | 'manager'>('guest')
  const [groupPaymentInfo] = useState(getGroupPaymentInfo)
  const [page, setPage] = useState<Page>(() => {
    const params = new URLSearchParams(window.location.search)
    return params.has('group') || params.has('settlement') ? 'group' : 'menu'
  })
  const [isGroupInvite, setIsGroupInvite] = useState(() => {
    const params = new URLSearchParams(window.location.search)
    return params.has('group') && !params.has('settlement')
  })
  const [managerPage, setManagerPage] = useState<'dashboard' | 'orders' | 'menu' | 'tables' | 'kitchen' | 'summary' | 'records' | 'employees' | 'wifi'>('dashboard')
  const [staffRole, setStaffRole] = useState<'kitchen' | 'admin'>('admin')
  const [locale, setLocale] = useState<Locale>(() => {
    const saved = localStorage.getItem(localeStorageKey)
    if (saved === 'en' || saved === 'ne') return saved
    return navigator.language.toLowerCase().startsWith('ne') ? 'ne' : 'en'
  })
  const [staffUnlocked, setStaffUnlocked] = useState(false)
  const [staffPasscodeOpen, setStaffPasscodeOpen] = useState(false)
  const [staffPasscode, setStaffPasscode] = useState('')
  const [tableConfig, setTableConfig] = useState(loadTableConfig)
  const [table, setTable] = useState(() => {
    const config = loadTableConfig()
    const requested = getRequestedTable()
    const initial = requested ?? (config.numbers.indexOf(8) !== -1 ? 8 : config.numbers[0] ?? 1)
    return String(initial).padStart(2, '0')
  })
  const [tableMenuOpen, setTableMenuOpen] = useState(false)
  const [printingTable, setPrintingTable] = useState<string | null>(null)
  const tableSelectorRef = useRef<HTMLDivElement>(null)
  const [tableEditor, setTableEditor] = useState<{ currentNumber: string; nextNumber: string } | null>(null)
  const [confirmDialog, setConfirmDialog] = useState<{ message: string; action: () => void } | null>(null)
  const askConfirm = (message: string, action: () => void) => setConfirmDialog({ message, action })
  const [items, setItems] = useState(loadMenuItems)
  const [menuDraft, setMenuDraft] = useState<MenuDraft | null>(null)
  const [cart, setCart] = useState<CartEntry[]>([])
  const [category, setCategory] = useState('Everything')
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [placeOrderOpen, setPlaceOrderOpen] = useState(false)
  const [orderPlacedOpen, setOrderPlacedOpen] = useState(false)
  const [wifiOpen, setWifiOpen] = useState(false)
  const [wifiConfig, setWifiConfig] = useState(loadWifiConfig)
  const [wifiDraft, setWifiDraft] = useState(loadWifiConfig)
  const [wifiGuest, setWifiGuest] = useState({ name: '', location: '', dob: '' })
  const [wifiQrReady, setWifiQrReady] = useState(false)
  const [waiterOpen, setWaiterOpen] = useState(false)
  const [waiterReason, setWaiterReason] = useState('A question about the menu')
  const [paymentMethod, setPaymentMethod] = useState('Cash payment')
  const [hybridCashInput, setHybridCashInput] = useState('')
  const [hybridOnlineInput, setHybridOnlineInput] = useState('')
  const [orderNote, setOrderNote] = useState('')
  const [toast, setToast] = useState('')
  const [groupName, setGroupName] = useState('')
  const [groupPhone, setGroupPhone] = useState('')
  const [groupSessions, setGroupSessions] = useState(loadGroupSessions)
  const [showGroupPayQrs, setShowGroupPayQrs] = useState(false)
  const [orders, setOrders] = useState(() => loadDemoState().orders)
  const [requests, setRequests] = useState(() => loadDemoState().requests)
  const [employees, setEmployees] = useState(loadEmployees)
  const [employeeDraft, setEmployeeDraft] = useState<{ name: string; role: EmployeeRole }>({ name: '', role: 'Server' })
  const [orderFilter, setOrderFilter] = useState('All orders')

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify({ orders, requests }))
  }, [orders, requests])

  useEffect(() => {
    localStorage.setItem(employeeStorageKey, JSON.stringify(employees))
  }, [employees])

  useEffect(() => {
    localStorage.setItem(tableConfigStorageKey, JSON.stringify(tableConfig))
  }, [tableConfig])

  useEffect(() => {
    localStorage.setItem(menuStorageKey, JSON.stringify(items))
  }, [items])

  useEffect(() => {
    localStorage.setItem(localeStorageKey, locale)
    document.documentElement.lang = locale
  }, [locale])

  useEffect(() => {
    localStorage.setItem(wifiConfigStorageKey, JSON.stringify(wifiConfig))
  }, [wifiConfig])

  useEffect(() => {
    localStorage.setItem(groupStorageKey, JSON.stringify(groupSessions))
  }, [groupSessions])

  useEffect(() => {
    const syncGroupSessions = (event: StorageEvent) => {
      if (event.key !== groupStorageKey) return
      setGroupSessions(loadGroupSessions())
    }
    window.addEventListener('storage', syncGroupSessions)
    return () => window.removeEventListener('storage', syncGroupSessions)
  }, [])

  useEffect(() => {
    const handleOnline = () => setToast('Connection restored')
    const handleOffline = () => setToast('You are offline. Menu and demo actions still work.')
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  useEffect(() => {
    if (!tableMenuOpen) return
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (event.target instanceof Node && !tableSelectorRef.current?.contains(event.target)) setTableMenuOpen(false)
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setTableMenuOpen(false)
    }
    document.addEventListener('mousedown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('mousedown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [tableMenuOpen])

  useEffect(() => {
    if (!printingTable) return
    const frame = window.requestAnimationFrame(() => {
      window.print()
      setPrintingTable(null)
    })
    return () => window.cancelAnimationFrame(frame)
  }, [printingTable])

  useEffect(() => {
    if (!toast) return
    const timeout = window.setTimeout(() => setToast(''), 3000)
    return () => window.clearTimeout(timeout)
  }, [toast])

  const modalOpen = placeOrderOpen || orderPlacedOpen || checkoutOpen || wifiOpen || waiterOpen || menuDraft !== null || tableEditor !== null || staffPasscodeOpen || confirmDialog !== null
  useEffect(() => {
    if (!modalOpen) return
    const openElement = document.activeElement as HTMLElement | null
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.stopPropagation()
      if (confirmDialog) setConfirmDialog(null)
      if (tableEditor) setTableEditor(null)
      if (menuDraft) setMenuDraft(null)
      if (staffPasscodeOpen) setStaffPasscodeOpen(false)
      if (waiterOpen) setWaiterOpen(false)
      if (wifiOpen) setWifiOpen(false)
      if (orderPlacedOpen) setOrderPlacedOpen(false)
      if (placeOrderOpen) setPlaceOrderOpen(false)
      if (checkoutOpen) setCheckoutOpen(false)
      openElement?.focus()
    }
    document.addEventListener('keydown', closeOnEscape, true)
    return () => document.removeEventListener('keydown', closeOnEscape, true)
  }, [modalOpen, confirmDialog, tableEditor, menuDraft, staffPasscodeOpen, waiterOpen, wifiOpen, orderPlacedOpen, placeOrderOpen, checkoutOpen])

  const categories = ['Everything', ...new Set(items.map((item) => item.category))]
  const visibleItems = items.filter((item) => item.available && (category === 'Everything' || item.category === category))
  const cartTotal = cart.reduce((total, entry) => total + entry.item.price * entry.quantity, 0)
  const tableActiveOrders = orders.filter((order) => order.table === table && order.status !== 'Served')
  const tableBillOrders = orders.filter((order) => order.table === table && order.payment === 'Pay later')
  const groupSession = groupSessions[table] ?? { members: ['Host'], contributions: {} }
  const members = groupSession.members
  const contributions = groupSession.contributions
  const activeOrder = [...tableActiveOrders].sort((a, b) => b.id.localeCompare(a.id))[0]
  const tablePlacedTotal = tableBillOrders.reduce((total, order) => total + order.total, 0)
  const latestTableOrder = [...orders].reverse().find((order) => order.table === table)
  const staffOrders = orders.filter((order) => order.status !== 'Served')
  const servedOrders = orders.filter((order) => order.status === 'Served')
  const filteredOrders = orderFilter === 'All orders' ? orders : orders.filter((order) => order.status === orderFilter)
  const tableNumbers = tableConfig.numbers.map((number) => String(number).padStart(2, '0'))
  const nextTableNumber = getNextAvailableTableNumber(tableConfig)
  const inviteBillValue = Number(new URLSearchParams(window.location.search).get('bill'))
  const inviteBillAmount = Number.isSafeInteger(inviteBillValue) && inviteBillValue >= 0 ? inviteBillValue : 0
  const splitBill = tablePlacedTotal || cartTotal || inviteBillAmount
  const explicitContributionTotal = members.reduce((total, member) => total + (contributions[member] ?? 0), 0)
  const unassignedMembers = members.filter((member) => contributions[member] === undefined)
  const unassignedMemberCount = unassignedMembers.length
  const unassignedBalance = Math.max(0, splitBill - explicitContributionTotal)
  const defaultContribution = unassignedMemberCount ? Math.floor(unassignedBalance / unassignedMemberCount) : 0
  const defaultShareRemainder = unassignedMemberCount ? unassignedBalance % unassignedMemberCount : 0
  const memberContribution = (name: string) => {
    if (contributions[name] !== undefined) return contributions[name]
    return defaultContribution + (unassignedMembers.indexOf(name) < defaultShareRemainder ? 1 : 0)
  }
  const contributionTotal = members.reduce((total, member) => total + memberContribution(member), 0)
  const hybridCashAmount = Number(hybridCashInput)
  const hybridOnlineAmount = Number(hybridOnlineInput)
  const hybridAmountsValid = Number.isSafeInteger(hybridCashAmount) && hybridCashAmount >= 0
    && Number.isSafeInteger(hybridOnlineAmount) && hybridOnlineAmount >= 0
    && hybridCashAmount + hybridOnlineAmount === tablePlacedTotal
  const groupInviteUrl = new URL(window.location.href)
  groupInviteUrl.searchParams.set('table', table)
  groupInviteUrl.searchParams.set('group', `shambhavi-${table}`)
  groupInviteUrl.searchParams.set('bill', String(splitBill))
  const t = uiText[locale]
  const demoSalesToday = orders.reduce((total, order) => total + (order.status === 'Served' ? order.total : 0), 0)
  const occupiedTables = new Set(staffOrders.map((order) => order.table)).size
  const newOrderCount = staffOrders.filter((order) => order.status === 'Received').length
  const alertCount = requests.length + newOrderCount

  const changeQuantity = (item: MenuItem, change: number) => {
    setCart((current) => {
      const existing = current.find((entry) => entry.item.id === item.id)
      if (!existing && change > 0) return [...current, { item, quantity: 1 }]
      return current
        .map((entry) => entry.item.id === item.id ? { ...entry, quantity: entry.quantity + change } : entry)
        .filter((entry) => entry.quantity > 0)
    })
  }

  const placeOrder = () => {
    if (!cart.length) return
    const order: Order = {
      id: String(Date.now()).slice(-4),
      table,
      items: cart.map(({ item, quantity }) => ({ id: item.id, name: item.name, quantity, price: item.price })),
      total: cartTotal,
      status: 'Received',
      time: 'Just now',
      payment: 'Pay later',
      note: orderNote.trim() || undefined,
    }
    setOrders((current) => [order, ...current])
    setCart([])
    setOrderNote('')
    setPlaceOrderOpen(false)
    setOrderPlacedOpen(true)
    setPage('track')
    setToast('Order placed with the kitchen')
  }

  const createStaffRequest = () => {
    setRequests((current) => [{ id: String(Date.now()), table, reason: waiterReason, time: 'Just now' }, ...current])
    setWaiterOpen(false)
    setToast('Your server has been notified')
  }

  const advanceOrder = (order: Order) => {
    const next: Record<OrderStatus, OrderStatus> = { Received: 'Preparing', Preparing: 'Ready', Ready: 'Served', Served: 'Served' }
    setOrders((current) => current.map((entry) => entry.id === order.id
      ? { ...entry, status: next[entry.status], servedAt: next[entry.status] === 'Served' ? new Date().toISOString() : entry.servedAt }
      : entry))
    if (order.status === 'Ready') setToast(`Table ${order.table} order #${order.id} served`)
  }

  const changePlacedQuantity = (orderId: string, itemId: string, change: number) => {
    setOrders((current) => current.map((order) => {
      if (order.id !== orderId || order.status !== 'Received') return order
      const currentItem = order.items.find((item) => item.id === itemId)
      if (!currentItem) return order
      const nextQuantity = currentItem.quantity + change
      const remainingItems = order.items.reduce((total, item) => total + item.quantity, 0)
      if (nextQuantity < 0 || (nextQuantity === 0 && remainingItems === currentItem.quantity)) return order
      const nextItems = nextQuantity === 0
        ? order.items.filter((item) => item.id !== itemId)
        : order.items.map((item) => item.id === itemId ? { ...item, quantity: nextQuantity } : item)
      return { ...order, items: nextItems, total: nextItems.reduce((total, item) => total + item.price * item.quantity, 0) }
    }))
    setToast('Order quantity updated')
  }

  const shareGroupInvite = async () => {
    try {
      await navigator.clipboard.writeText(groupInviteUrl.toString())
      setToast('Group invite link copied')
    } catch {
      setToast('Invite link ready to share')
    }
  }

  const memberPaymentUrl = (member: string) => {
    const url = new URL(groupInviteUrl)
    url.searchParams.delete('group')
    url.searchParams.delete('bill')
    url.searchParams.set('settlement', '1')
    url.searchParams.set('member', member)
    const phone = groupSession.details?.[member]?.phone
    if (phone) url.searchParams.set('phone', phone)
    url.searchParams.set('amount', String(memberContribution(member)))
    return url.toString()
  }

  const prepareGroupPayments = () => {
    if (members.length < 2) {
      setToast('Invite at least one member before creating group payment QRs')
      return
    }
    if (contributionTotal !== splitBill) {
      setToast('Member amounts must add up to the bill total')
      return
    }
    setShowGroupPayQrs(true)
    setToast('Per-member payment QRs are ready · demo only')
  }

  const openStaffWorkspace = () => {
    if (staffUnlocked) setMode('manager')
    else setStaffPasscodeOpen(true)
  }

  const unlockStaffWorkspace = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (staffPasscode !== demoPasscode) {
      setToast('Incorrect demo passcode')
      return
    }
    setStaffUnlocked(true)
    setStaffPasscodeOpen(false)
    setStaffPasscode('')
    setManagerPage(staffRole === 'kitchen' ? 'kitchen' : 'dashboard')
    setMode('manager')
  }

  const addEmployee = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const name = employeeDraft.name.trim()
    if (!name) {
      setToast('Enter an employee name')
      return
    }
    if (employees.length >= 5) {
      setToast('This small-team demo supports up to five employees')
      return
    }
    if (employees.some((employee) => employee.name.toLocaleLowerCase() === name.toLocaleLowerCase())) {
      setToast('That employee is already on the roster')
      return
    }
    setEmployees((current) => [...current, { id: crypto.randomUUID(), name, role: employeeDraft.role, active: true }])
    setEmployeeDraft((current) => ({ ...current, name: '' }))
    setToast(`${name} added to the demo roster`)
  }

  const logoutStaff = () => {
    setStaffUnlocked(false)
    setStaffPasscode('')
    setStaffPasscodeOpen(false)
    setStaffRole('admin')
    setManagerPage('dashboard')
    setMode('guest')
    setToast('Logged out of the staff workspace')
  }

  const openWifiAccess = () => {
    setWifiQrReady(false)
    setWifiOpen(true)
  }

  const saveWifiGuest = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!wifiGuest.name.trim() || !wifiGuest.location.trim() || !wifiGuest.dob) {
      setToast('Enter your name, location, and date of birth')
      return
    }
    setWifiQrReady(true)
  }

  const saveWifiConfig = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!wifiDraft.ssid.trim() || !wifiDraft.password.trim()) {
      setToast('Enter both the Wi-Fi name and password')
      return
    }
    setWifiConfig({ ssid: wifiDraft.ssid.trim(), password: wifiDraft.password })
    setToast('Wi-Fi password updated for the guest QR')
  }

  const openCheckout = () => {
    const defaultCash = Math.floor(tablePlacedTotal / 2)
    setHybridCashInput(String(defaultCash))
    setHybridOnlineInput(String(tablePlacedTotal - defaultCash))
    setCheckoutOpen(true)
  }

  const checkoutActiveOrder = () => {
    if (!tableBillOrders.length) return
    if (paymentMethod === 'Hybrid payment' && !hybridAmountsValid) {
      setToast('Cash and online amounts must add up to the bill total')
      return
    }
    const payment = paymentMethod === 'Online payment'
      ? 'Online demo'
      : paymentMethod === 'Hybrid payment'
        ? `Hybrid · cash ${money(hybridCashAmount)} + online ${money(hybridOnlineAmount)}`
        : paymentMethod === 'Split with friends'
          ? 'Split with friends'
          : 'Cash'
    setOrders((current) => current.map((order) =>
      tableBillOrders.some((billOrder) => billOrder.id === order.id) ? { ...order, payment } : order))
    setCheckoutOpen(false)
    setToast(paymentMethod === 'Split with friends' ? 'Split bill ready' : 'Checkout method saved')
  }

  const exportDailySummary = () => {
    const rows = [
      ['Order', 'Table', 'Status', 'Payment', 'Items', 'Total NPR'],
      ...orders.map((order) => [
        order.id,
        order.table,
        order.status,
        order.payment,
        String(order.items.reduce((sum, item) => sum + item.quantity, 0)),
        String(order.total),
      ]),
    ]
    const csv = rows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `shambhavi-daily-summary-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  const chooseTable = (number: string) => {
    setTable(number)
    setTableMenuOpen(false)
    const url = new URL(window.location.href)
    url.searchParams.set('table', number)
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`)
  }

  const openMenuEditor = (item?: MenuItem) => {
    setMenuDraft(item
      ? { id: item.id, name: item.name, description: item.description, price: String(item.price), category: item.category, image: item.image, tag: item.tag ?? '', vegetarianConfirmed: true }
      : { name: '', description: '', price: '', category: 'Tea & coffee', image: '', tag: '', vegetarianConfirmed: true })
  }

  const saveMenuItem = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!menuDraft) return
    const price = Number(menuDraft.price)
    if (!menuDraft.name.trim() || !Number.isFinite(price) || price <= 0 || !menuDraft.vegetarianConfirmed) {
      setToast('Enter the item name, a valid price, and confirm it is vegetarian')
      return
    }
    const existing = items.find((item) => item.id === menuDraft.id)
    const item: MenuItem = {
      id: menuDraft.id ?? `item-${Date.now()}`,
      name: menuDraft.name.trim(),
      description: menuDraft.description.trim(),
      price,
      category: menuDraft.category.trim(),
      image: menuDraft.image.trim() || existing?.image || photo('photo-1547592180-85f173990554'),
      tag: menuDraft.tag.trim() || undefined,
      available: existing?.available ?? true,
    }
    if (existing && category === existing.category && item.category !== existing.category
      && items.filter((entry) => entry.category === existing.category).length === 1) setCategory('Everything')
    setItems((current) => existing
      ? current.map((entry) => entry.id === existing.id ? item : entry)
      : [...current, item])
    setCart((current) => current.map((entry) => entry.item.id === item.id ? { ...entry, item } : entry))
    setMenuDraft(null)
    setToast(existing ? 'Menu item updated' : 'Menu item added')
  }

  const deleteMenuItem = (item: MenuItem) => {
    askConfirm(`Delete "${item.name}" from the menu?`, () => {
      if (category === item.category && items.filter((entry) => entry.category === item.category).length === 1) setCategory('Everything')
      setItems((current) => current.filter((entry) => entry.id !== item.id))
      setCart((current) => current.filter((entry) => entry.item.id !== item.id))
      setToast(`${item.name} deleted from the menu`)
    })
  }

  const addTable = () => {
    if (nextTableNumber === null) {
      setToast('The table limit has been reached')
      return
    }
    const nextNumber = nextTableNumber
    setTableConfig((current) => ({ numbers: [...current.numbers, nextNumber].sort((a, b) => a - b), nextNumber: nextNumber + 1 }))
    setToast(`Table ${String(nextNumber).padStart(2, '0')} added`)
  }

  const deleteTable = (number: string) => {
    if (tableNumbers.length <= 1) {
      setToast('Keep at least one active table')
      return
    }
    askConfirm(`Remove table ${number}? Its printed QR code will no longer be valid.`, () => {
      const remaining = tableConfig.numbers.filter((entry) => entry !== Number(number))
      setTableConfig((current) => ({ ...current, numbers: current.numbers.filter((entry) => entry !== Number(number)) }))
      if (table === number) chooseTable(String(remaining[0]).padStart(2, '0'))
      setToast(`Table ${number} removed`)
    })
  }

  const saveTableNumber = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!tableEditor) return
    const nextNumber = Number(tableEditor.nextNumber)
    const formattedNumber = String(nextNumber).padStart(2, '0')
    if (!Number.isInteger(nextNumber) || nextNumber < 1 || nextNumber > maxTableCount) {
      setToast(`Enter a table number from 1 to ${maxTableCount}`)
      return
    }
    if (nextNumber !== Number(tableEditor.currentNumber) && tableConfig.numbers.indexOf(nextNumber) !== -1) {
      setToast(`Table ${formattedNumber} already exists`)
      return
    }
    if (nextNumber === Number(tableEditor.currentNumber)) {
      setTableEditor(null)
      setToast(`Table updated to ${formattedNumber}`)
      return
    }
    askConfirm(`Change table ${tableEditor.currentNumber} to ${formattedNumber}? Print a new QR code; the old code will stop working.`, () => {
      setTableConfig((current) => ({
        numbers: current.numbers.map((number) => number === Number(tableEditor.currentNumber) ? nextNumber : number).sort((a, b) => a - b),
        nextNumber: current.nextNumber,
      }))
      if (table === tableEditor.currentNumber) chooseTable(formattedNumber)
      setTableEditor(null)
      setToast(`Table updated to ${formattedNumber}`)
    })
  }

  const addGroupMember = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const name = groupName.trim()
    const phone = groupPhone.trim()
    if (!name || !phone) return
    if (members.some((member) => member.toLowerCase() === name.toLowerCase())) {
      setToast('That person is already at the table')
      return
    }
    setGroupSessions((current) => {
      const session = current[table] ?? { members: ['Host'], contributions: {} }
      return {
        ...current,
        [table]: {
          ...session,
          members: [...session.members, name],
          details: { ...session.details, [name]: { phone } },
        },
      }
    })
    setGroupName('')
    setGroupPhone('')
    setIsGroupInvite(false)
    setToast(`${name} joined the table`)
  }

  const setMemberContribution = (name: string, value: number) => {
    setGroupSessions((current) => {
      const session = current[table] ?? { members: ['Host'], contributions: {} }
      const currentMembers = session.members
      const remainingMembers = currentMembers.filter((member) => session.contributions[member] === undefined)
      const explicitTotal = currentMembers.reduce((total, member) => total + (session.contributions[member] ?? 0), 0)
      const remaining = Math.max(0, splitBill - explicitTotal)
      const base = remainingMembers.length ? Math.floor(remaining / remainingMembers.length) : 0
      const remainder = remainingMembers.length ? remaining % remainingMembers.length : 0
      const otherTotal = currentMembers.filter((member) => member !== name).reduce((total, member) => {
        if (session.contributions[member] !== undefined) return total + session.contributions[member]
        const unassignedIndex = remainingMembers.indexOf(member)
        return total + base + (unassignedIndex < remainder ? 1 : 0)
      }, 0)
      const maximum = Math.max(0, splitBill - otherTotal)
      return {
        ...current,
        [table]: {
          ...session,
          contributions: {
            ...session.contributions,
            [name]: Math.min(maximum, Math.max(0, Math.round(value))),
          },
        },
      }
    })
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => { setMode('guest'); setPage('menu') }} aria-label="Shambhavi Eatery home">
          <span className="brand-mark"><Flame size={18} fill="currentColor" /></span>
          <span className="brand-word">Shambhavi<span>.</span></span>
        </button>
        <div className="topbar-center"><MapPin size={13} /> ITAHARI, NEPAL <span className="topbar-divider">/</span> LISTING CLOSES 8:00 PM</div>
        <div className="topbar-actions">
          {mode === 'guest' && <div className="table-selector" ref={tableSelectorRef}>
            <button className="table-switch" aria-expanded={tableMenuOpen} aria-haspopup="true" onClick={() => setTableMenuOpen((open) => !open)}><QrCode size={15} /> TABLE {table} <ChevronDown size={14} /></button>
            {tableMenuOpen && <div className="table-selector-menu" role="group" aria-label="Choose a table">{tableNumbers.map((number) => <button key={number} aria-pressed={table === number} onClick={() => chooseTable(number)}>{number}</button>)}</div>}
          </div>}
          <div className="mode-switch" aria-label="Choose workspace">
            <button className={mode === 'guest' ? 'selected' : ''} onClick={() => setMode('guest')}><UserRound size={15} /> {t.guest}</button>
            <button className={mode === 'manager' ? 'selected' : ''} onClick={openStaffWorkspace} aria-label="Open Staff or Admin workspace"><Utensils size={15} /> {t.staff} / Admin</button>
          </div>
          <button className="locale-switch" onClick={() => setLocale((current) => current === 'en' ? 'ne' : 'en')} aria-label={locale === 'en' ? 'Switch to Nepali' : 'Switch to English'}><Globe2 size={14} /> {locale === 'en' ? 'नेपाली' : 'EN'}</button>
        </div>
      </header>

      {mode === 'guest' ? (
        tableNumbers.indexOf(table) !== -1 ? (
        <main className="guest-workspace">
          <div className="guest-topline">
            <div className="welcome-copy"><span className="eyebrow"><Sparkles size={13} /> GOOD EVENING, TABLE {table}</span><h1>Itahari,<br /><em>come hungry.</em></h1><p>Your veg hub in Itahari — a comforting bowl, a quick bite, and one more cup of tea.</p><div className="guest-rating"><span><Star size={14} fill="currentColor" /> 4.5</span><span>10 Google reviews</span></div></div>
            <div className="welcome-image"><img src={photo('photo-1414235077428-338989a2e8c0')} alt="Illustrative restaurant dining scene" loading="eager" /><div className="image-caption"><span>SHAMBHAVI EATERY · VEG HUB</span><strong>Good food.<br />A warm welcome.</strong></div></div>
          </div>

          <section className="venue-strip" aria-label="Venue details"><a className="venue-location" href={mapsUrl} target="_blank" rel="noreferrer"><MapPin size={17} /><span><b>FIND US</b>9 Laligurans Marga, Itahari, Koshi Province 56705</span><ArrowRight size={15} /></a><a className="venue-phone" href="tel:9824330939"><Phone size={16} /><span><b>CALL THE EATERY</b>982-4330939</span></a><div className="venue-features"><span>Wheelchair-accessible entrance</span><span>LGBTQ+ friendly</span><button type="button" onClick={openWifiAccess}><Wifi size={13} /> {t.wifi}</button></div></section>

          <nav className="guest-tabs" aria-label="Guest navigation">
            <button className={page === 'menu' ? 'active' : ''} onClick={() => setPage('menu')}><Utensils size={16} /> {t.menu}</button>
            <button className={page === 'track' ? 'active' : ''} onClick={() => setPage('track')}><Clock3 size={16} /> {t.track} {activeOrder && <span className="tab-dot" />}</button>
            <button className={page === 'group' ? 'active' : ''} onClick={() => setPage('group')}><UsersRound size={16} /> {t.split}</button>
            <button className="call-waiter" onClick={() => setWaiterOpen(true)}><BellRing size={16} /> {t.call}</button>
          </nav>

          {page === 'menu' && (
            <div className="menu-layout">
              <section className="menu-section">
                <div className="section-heading"><div><span className="eyebrow"><Leaf size={13} /> 100% VEGETARIAN · SAMPLE MENU & PRICES</span><h2>Local favorites</h2></div><span className="menu-count">{visibleItems.length} DISHES</span></div>
                <div className="category-list">{categories.map((name) => <button key={name} className={category === name ? 'chosen' : ''} onClick={() => setCategory(name)}>{name}</button>)}</div>
                <div className="dish-grid">
                  {visibleItems.map((item) => {
                    const quantity = cart.find((entry) => entry.item.id === item.id)?.quantity ?? 0
                    return <article className="dish-card" key={item.id}>
                      <div className="dish-photo"><img src={item.image} alt={item.name} loading="lazy" />{item.tag && <span className="dish-tag">{item.tag}</span>}</div>
                      <div className="dish-details"><div className="dish-title-line"><h3>{item.name}</h3><span>{money(item.price)}</span></div>{item.description && <p>{item.description}</p>}<div className="dish-action"><span className="diet-tag"><Leaf size={13} /> VEGETARIAN</span>{quantity ? <QuantityControl value={quantity} onMinus={() => changeQuantity(item, -1)} onPlus={() => changeQuantity(item, 1)} /> : <button className="add-button" onClick={() => changeQuantity(item, 1)} aria-label={`Add ${item.name}`}><Plus size={16} /> Add</button>}</div></div>
                    </article>
                  })}
                </div>
              </section>
              <aside className="order-sidebar">
                <div className="side-heading"><div><span className="eyebrow">TABLE {table}</span><h2>Your order</h2></div><ShoppingBag size={19} /></div>
                {tableBillOrders.length > 0 && <div className="placed-orders-section"><div className="sidebar-section-heading"><span>Placed orders</span><b>{money(tablePlacedTotal)}</b></div>{tableBillOrders.map((placedOrder) => <div className="placed-order-card" key={placedOrder.id}><div><b>#{placedOrder.id}</b><span className={`status-pill status-${placedOrder.status.toLowerCase()}`}>{placedOrder.status}</span></div>{placedOrder.items.map((item) => <p key={item.id}><span>{item.quantity} × {item.name}</span><b>{money(item.price * item.quantity)}</b></p>)}</div>)}</div>}
                {cart.length ? <div className="draft-cart-section"><div className="sidebar-section-heading"><span>New items</span><b>{money(cartTotal)}</b></div><div className="cart-lines">{cart.map(({ item, quantity }) => <div className="cart-line" key={item.id}><div><strong>{item.name}</strong><span>{money(item.price)} each</span></div><QuantityControl value={quantity} onMinus={() => changeQuantity(item, -1)} onPlus={() => changeQuantity(item, 1)} /><b>{money(item.price * quantity)}</b></div>)}</div><div className="cart-total"><span>New items subtotal</span><strong>{money(cartTotal)}</strong></div><button className="primary-button checkout-button" onClick={() => setPlaceOrderOpen(true)}>Place order <ArrowRight size={17} /></button></div> : tableBillOrders.length === 0 ? <div className="empty-cart"><div className="empty-icon"><ShoppingBag size={21} /></div><strong>Your table is just getting started</strong><p>Add a plate from the menu and it will appear here.</p></div> : null}
                {tableBillOrders.length > 0 && <button className="text-button" onClick={openCheckout}><CreditCard size={15} /> Checkout table bill · {money(tablePlacedTotal)}</button>}
                {tableBillOrders.length > 0 && <button className="text-button" onClick={() => setPage('group')}><UsersRound size={15} /> Split this bill with your table</button>}
                <div className="sidebar-help"><CircleHelp size={15} /><span>Questions or extra napkins?</span><button onClick={() => setWaiterOpen(true)}>Ask us</button></div>
              </aside>
            </div>
          )}

            {page === 'track' && <OrderTracking
              order={activeOrder ?? tableBillOrders[tableBillOrders.length - 1] ?? latestTableOrder}
              orders={tableBillOrders}
              locale={locale}
              onBrowse={() => setPage('menu')}
              onChangeQuantity={changePlacedQuantity}
              onCheckout={openCheckout}
            />}
          {page === 'group' && (groupPaymentInfo ? <section className="group-payment-detail">
            <span className="eyebrow"><QrCode size={14} /> GROUP PAYMENT · TABLE {groupPaymentInfo.table}</span>
            <h2>Payment details</h2>
            <div className="member-payment-summary"><span>Member</span><b>{groupPaymentInfo.member}</b>{groupPaymentInfo.phone && <><span>Phone</span><b>{groupPaymentInfo.phone}</b></>}<span>Amount to pay</span><strong>{money(groupPaymentInfo.amount)}</strong></div>
            <div className="demo-notice"><CircleHelp size={16} /><span>This QR shows the amount assigned by the group host. It is a demo only; no payment is processed.</span></div>
            <button className="outline-button" onClick={() => setPage('menu')}>Back to menu</button>
          </section> : <section className="group-layout">
            <div className="group-main"><span className="eyebrow"><UsersRound size={13} /> GOOD COMPANY, ONE BILL</span><h2>Better together.</h2><p className="group-intro">Invite everyone at your table. Each person can see the shared bill and add their part before you settle up.</p>
              <div className="group-people">{members.map((name, index) => <div className="person-row" key={`${name}-${index}`}><span className={`person-avatar avatar-${index % 4}`}>{name.slice(0, 1).toUpperCase()}</span><div><strong>{name}{index === 0 && <small> HOST</small>}</strong><span>{groupSession.details?.[name]?.phone || (index === 0 ? 'Group host' : 'Joined by invite')}</span></div><label className="contribution-input"><span>NPR</span><input aria-label={`${name}'s contribution`} type="number" min="0" max={Math.max(0, splitBill - members.filter((member) => member !== name).reduce((total, member) => total + memberContribution(member), 0))} step="1" value={memberContribution(name)} onChange={(event) => setMemberContribution(name, Number(event.target.value))} /></label></div>)}</div>
              {isGroupInvite && <form className="join-form group-join-form" onSubmit={addGroupMember}><label htmlFor="member-name">Join this group bill</label><input id="member-name" required maxLength={50} value={groupName} onChange={(event) => setGroupName(event.target.value)} placeholder="Your name" /><label htmlFor="member-phone">Phone number</label><input id="member-phone" required type="tel" maxLength={20} value={groupPhone} onChange={(event) => setGroupPhone(event.target.value)} placeholder="Your phone number" /><button className="outline-button" type="submit"><UsersRound size={16} /> Join group</button></form>}
              <div className="demo-notice"><CircleHelp size={16} /><span>Each member starts with an equal share and can adjust their amount. Demo group members sync only in this browser; cross-device sharing needs a live service.</span></div>
            </div>
            <aside className="group-share">{showGroupPayQrs ? <>
              <span className="eyebrow">MEMBER PAYMENT QRS</span><h3>Scan your amount</h3><p>Each QR opens that member's name and assigned amount.</p>
              <div className="member-payment-qr-grid">{members.map((member) => <div className="member-payment-qr" key={member}><QRCodeSVG value={memberPaymentUrl(member)} size={112} /><b>{member}</b><span>{money(memberContribution(member))}</span></div>)}</div>
              <button className="outline-button" onClick={() => setShowGroupPayQrs(false)}>Back to group split</button>
            </> : <>
              <span className="eyebrow">TABLE {table} INVITE</span><div className="qr-frame"><QRCodeSVG value={groupInviteUrl.toString()} size={152} /></div><h3>Bring your people in</h3><p>Scan to join this table's shared bill.</p><button className="primary-button" onClick={shareGroupInvite}><Copy size={16} /> Copy invite link</button>
              <div className="split-preview"><div><span>SHARED BILL</span><b>{money(splitBill)}</b></div><div><span>STILL TO COVER</span><b>{money(Math.max(0, splitBill - contributionTotal))}</b></div></div>
              <p className="contribution-hint">{money(contributionTotal)} allocated · about {money(defaultContribution)} each</p>
              <button className="primary-button group-pay-button" onClick={prepareGroupPayments}><CreditCard size={15} /> Pay with group</button>
            </>}</aside>
          </section>)}
        </main>
        ) : (
          <main className="guest-workspace">
            <section className="inactive-table-notice">
              <span className="empty-icon"><QrCode size={22} /></span>
              <span className="eyebrow">TABLE {table} IS NO LONGER ACTIVE</span>
              <h1>This QR code has expired.</h1>
              <p>Please scan a current table QR code or ask a team member for help.</p>
            </section>
          </main>
        )
      ) : (
        <main className="manager-workspace">
          <aside className="manager-nav"><div className="manager-label">{staffRole === 'kitchen' ? 'KITCHEN WORKSPACE' : 'ADMIN WORKSPACE'}</div>{staffRole === 'admin' && <button className={managerPage === 'dashboard' ? 'current' : ''} onClick={() => setManagerPage('dashboard')}><LayoutDashboard size={17} /> Dashboard</button>}<button className={managerPage === 'kitchen' ? 'current' : ''} onClick={() => setManagerPage('kitchen')}><CookingPot size={17} /> Kitchen display</button>{staffRole === 'kitchen' ? <button className={managerPage === 'summary' ? 'current' : ''} onClick={() => setManagerPage('summary')}><LayoutDashboard size={17} /> Daily records</button> : <><button className={managerPage === 'orders' ? 'current' : ''} onClick={() => setManagerPage('orders')}><ReceiptText size={17} /> Live orders <span>{staffOrders.length}</span></button><button className={managerPage === 'menu' ? 'current' : ''} onClick={() => setManagerPage('menu')}><ChefHat size={17} /> Menu & availability</button><button className={managerPage === 'tables' ? 'current' : ''} onClick={() => setManagerPage('tables')}><QrCode size={17} /> Tables & QR codes</button><button className={managerPage === 'summary' ? 'current' : ''} onClick={() => setManagerPage('summary')}><LayoutDashboard size={17} /> Daily summary</button><button className={managerPage === 'records' ? 'current' : ''} onClick={() => setManagerPage('records')}><ReceiptText size={17} /> All records</button><button className={managerPage === 'employees' ? 'current' : ''} onClick={() => setManagerPage('employees')}><UsersRound size={17} /> Employees <span>{employees.length}</span></button><button className={managerPage === 'wifi' ? 'current' : ''} onClick={() => { setWifiDraft(wifiConfig); setManagerPage('wifi') }}><Wifi size={17} /> Free Wi-Fi</button></>}<div className="nav-status"><span className="open-dot" /> Service is open</div></aside>
          <section className="manager-main">
            <div className="manager-header"><div><span className="eyebrow">SHAMBHAVI EATERY <span className="eyebrow-dot">·</span> {serviceDate}</span><h1>{managerPage === 'dashboard' ? 'Dashboard' : managerPage === 'orders' ? 'Service overview' : managerPage === 'menu' ? 'Menu & availability' : managerPage === 'tables' ? 'Tables & QR codes' : managerPage === 'kitchen' ? 'Kitchen display' : managerPage === 'summary' ? 'Daily summary' : managerPage === 'records' ? 'All records' : managerPage === 'employees' ? 'Employee management' : 'Free Wi-Fi'}</h1></div><div className="manager-header-actions"><div className="manager-profile"><span className="profile-avatar">{staffRole === 'kitchen' ? 'K' : 'A'}</span><span><b>{staffRole === 'kitchen' ? 'Kitchen staff' : 'Administrator'}</b><small>Staff workspace · demo</small></span></div><button className="logout-button" onClick={logoutStaff}><LogOut size={15} /> Log out</button></div></div>
            <div className="demo-notice staff-demo-warning"><CircleHelp size={16} /><span><b>DEMO ONLY · NOT SECURE AUTHENTICATION.</b> This client-side workspace uses shared browser data and can be accessed by anyone using the app. Use sample data only; do not rely on it for live operations or sensitive staff information.</span></div>
            {managerPage === 'dashboard' && staffRole === 'admin' && <>
              <div className="metrics-row dashboard-metrics"><Metric icon={<ReceiptText size={17} />} label="OPEN ORDERS" value={String(staffOrders.length).padStart(2, '0')} note="Orders not yet served" tone="green" /><Metric icon={<WalletCards size={17} />} label="SERVED SALES" value={money(demoSalesToday)} note="Demo records only" tone="amber" /><Metric icon={<Utensils size={17} />} label="TABLES IN SERVICE" value={`${occupiedTables} / ${tableNumbers.length}`} note="Tables with open orders" tone="blue" /><Metric icon={<BellRing size={17} />} label="NEEDS ATTENTION" value={String(alertCount).padStart(2, '0')} note="New orders and requests" tone="rose" /></div>
              <div className="manager-content-grid dashboard-grid">
                <section className="orders-panel dashboard-orders"><div className="panel-heading"><div><span className="eyebrow">SERVICE AT A GLANCE</span><h2>Recent live orders</h2></div><button className="outline-button" onClick={() => setManagerPage('orders')}>View all <ArrowRight size={14} /></button></div>{staffOrders.slice(0, 5).map((order) => <article className="dashboard-order-row" key={order.id}><div><b>Order #{order.id}</b><span>Table {order.table} · {order.time}</span></div><span className={`status-pill status-${order.status.toLowerCase()}`}>{order.status}</span><b>{money(order.total)}</b></article>)}{staffOrders.length === 0 && <div className="empty-state">No active orders. New guest orders will appear here.</div>}</section>
                <div className="dashboard-side"><section className="orders-panel dashboard-alerts"><div className="panel-heading"><div><span className="eyebrow">FOLLOW UP</span><h2>Needs attention</h2></div><BellRing size={18} /></div>{newOrderCount > 0 && <button className="dashboard-alert-row" onClick={() => { setOrderFilter('Received'); setManagerPage('orders') }}><span className="dashboard-alert-icon"><ReceiptText size={16} /></span><span><b>{newOrderCount} new {newOrderCount === 1 ? 'order' : 'orders'}</b><small>Not started in the kitchen</small></span><ArrowRight size={15} /></button>}{requests.length > 0 && <button className="dashboard-alert-row" onClick={() => setManagerPage('orders')}><span className="dashboard-alert-icon"><BellRing size={16} /></span><span><b>{requests.length} customer {requests.length === 1 ? 'request' : 'requests'}</b><small>Review from the service overview</small></span><ArrowRight size={15} /></button>}{newOrderCount === 0 && requests.length === 0 && <div className="empty-state">Nothing needs attention right now.</div>}</section>
                <section className="orders-panel dashboard-shortcuts"><span className="eyebrow">QUICK ACTIONS</span><button onClick={() => setManagerPage('menu')}><ChefHat size={16} /> Update menu availability <ArrowRight size={14} /></button><button onClick={() => setManagerPage('tables')}><QrCode size={16} /> Manage table QR codes <ArrowRight size={14} /></button><button onClick={() => setManagerPage('summary')}><LayoutDashboard size={16} /> Review daily summary <ArrowRight size={14} /></button></section></div>
              </div><div className="demo-notice"><CircleHelp size={16} /><span>Dashboard figures use this browser's demo data. They are not synced to other devices or a production database.</span></div>
            </>}
            {managerPage === 'orders' && <>
              <div className="metrics-row"><Metric icon={<ReceiptText size={17} />} label="OPEN ORDERS" value={String(staffOrders.length).padStart(2, '0')} note="Across the floor" tone="green" /><Metric icon={<WalletCards size={17} />} label="DEMO SALES TODAY" value={money(demoSalesToday)} note="Settled orders in this demo" tone="amber" /><Metric icon={<Clock3 size={17} />} label="AVG. KITCHEN TIME" value="14 min" note="Sample service figure" tone="blue" /></div>
              <div className="manager-content-grid"><section className="orders-panel"><div className="panel-heading"><div><span className="eyebrow">KITCHEN & FLOOR</span><h2>Live orders <span className="live-pill"><span /> LIVE</span></h2></div><button className="icon-button" aria-label="Filter orders"><ChevronDown size={16} /></button></div><div className="filter-tabs">{['All orders', 'Received', 'Preparing', 'Ready'].map((filter) => <button key={filter} className={orderFilter === filter ? 'selected' : ''} onClick={() => setOrderFilter(filter)}>{filter}{filter === 'All orders' && <span>{orders.length}</span>}</button>)}</div><div className="order-list">{filteredOrders.map((order) => <article className="manager-order" key={order.id}><div className="order-topline"><strong>Order #{order.id}</strong><span className={`status-pill status-${order.status.toLowerCase()}`}>{order.status}</span></div><div className="order-meta"><span>TABLE {order.table}</span><span><Clock3 size={13} /> {order.time}</span><span><CreditCard size={13} /> {order.payment}</span></div><div className="order-items">{order.items.map((item) => <div key={item.id}><span>{item.quantity} × {item.name}</span><b>{money(item.price * item.quantity)}</b></div>)}</div>{order.note && <p className="kitchen-note"><span>KITCHEN NOTE</span>{order.note}</p>}<div className="order-footer"><span>{order.items.reduce((sum, item) => sum + item.quantity, 0)} items <b>·</b> {money(order.total)}</span>{order.status !== 'Served' && <button className="advance-button" onClick={() => advanceOrder(order)}>{order.status === 'Ready' ? 'Mark served' : order.status === 'Preparing' ? 'Mark ready' : 'Start preparing'} <ArrowRight size={14} /></button>}</div></article>)}{filteredOrders.length === 0 && <div className="empty-state">No orders in this stage right now.</div>}</div></section>
                <aside className="requests-panel"><div className="panel-heading"><div><span className="eyebrow">FROM YOUR GUESTS</span><h2>Need a hand? <span className="request-count">{requests.length}</span></h2></div><BellRing size={18} /></div><p className="request-caption">Guest requests are routed here for your team.</p>{requests.length ? requests.map((request) => <div className="request-card" key={request.id}><div className="request-icon"><BellRing size={16} /></div><div><b>Table {request.table}</b><span>{request.reason}</span><small>{request.time}</small></div><button className="resolve-button" onClick={() => { setRequests((current) => current.filter((entry) => entry.id !== request.id)); setToast(`Table ${request.table} request resolved`) }} aria-label="Resolve request"><Check size={16} /></button></div>) : <div className="requests-empty"><CheckCircle2 size={20} /><span>All caught up. No guest requests.</span></div>}<div className="team-note"><Sparkles size={15} /><span>Keep an eye on the floor. Guests can request help right from their table.</span></div></aside>
              </div>
            </>}
            {managerPage === 'menu' && <section className="manager-table-panel">
              <div className="panel-heading">
                <div><span className="eyebrow"><Leaf size={13} /> VEGETARIAN MENU</span><h2>Menu items</h2></div>
                <div className="manager-panel-actions"><span className="availability-note">{items.length} items · saved in this browser</span><button className="outline-button add-table-button" onClick={() => openMenuEditor()}><Plus size={15} /> Add item</button></div>
              </div>
              <div className="menu-admin-list">{items.map((item) => <article className="menu-admin-row" key={item.id}>
                <img src={item.image} alt="" loading="lazy" />
                <div className="menu-admin-description"><b><Leaf size={13} /> {item.name}</b><span>{item.category} · {money(item.price)} · Vegetarian</span><small>{item.description}</small></div>
                <div className="menu-row-actions">
                  <button className={`availability-toggle ${item.available ? 'on' : ''}`} aria-pressed={item.available} onClick={() => setItems((current) => current.map((entry) => entry.id === item.id ? { ...entry, available: !entry.available } : entry))}><span />{item.available ? 'Available' : 'Paused'}</button>
                  <button className="manager-icon-button" aria-label={`Edit ${item.name}`} onClick={() => openMenuEditor(item)}><Pencil size={15} /></button>
                  <button className="manager-icon-button danger" aria-label={`Delete ${item.name}`} onClick={() => deleteMenuItem(item)}><Trash2 size={15} /></button>
                </div>
              </article>)}
              {!items.length && <div className="empty-state">No menu items yet. Add a vegetarian dish to get started.</div>}</div>
              <div className="demo-notice"><CircleHelp size={16} /><span>Menu edits are saved in this browser demo. Confirm each new dish is vegetarian before publishing it to guests.</span></div>
            </section>}
            {managerPage === 'tables' && <section className="manager-table-panel">
              <div className="panel-heading">
                <div><span className="eyebrow">SCAN TO START AN ORDER</span><h2>Tables & QR codes</h2></div>
                <div className="table-management-actions"><span className="availability-note">{tableNumbers.length} {tableNumbers.length === 1 ? 'table' : 'tables'} configured</span><button className="outline-button add-table-button" onClick={addTable} disabled={nextTableNumber === null}><Plus size={15} /> Add table</button></div>
              </div>
              <div className="table-qr-grid">{tableNumbers.map((number) => <article className="table-qr-card" data-print-table={printingTable === number ? 'true' : undefined} key={number}>
                <div><span className="eyebrow">TABLE</span><h3>{number}</h3></div>
                <QRCodeSVG value={`${window.location.origin}${window.location.pathname}?table=${number}`} size={76} />
                <div className="table-qr-actions">
                  <button onClick={() => setPrintingTable(number)} aria-label={`Print QR code for table ${number}`}><Printer size={13} /> Print QR</button>
                  <button onClick={() => { chooseTable(number); setMode('guest'); setPage('menu') }}>Preview <ArrowRight size={14} /></button>
                  <button onClick={() => setTableEditor({ currentNumber: number, nextNumber: number })} aria-label={`Edit table ${number}`}><Pencil size={13} /> Edit #</button>
                  <button className="danger-action" onClick={() => deleteTable(number)} aria-label={`Remove table ${number}`}><Trash2 size={13} /> Remove</button>
                </div>
              </article>)}</div>
              <div className="demo-notice"><QrCode size={16} /><span>Print QR codes one table at a time. Renaming or removing a table invalidates its old printed QR; print a replacement after changing table numbers.</span></div>
            </section>}
            {managerPage === 'kitchen' && <section className="kitchen-board" aria-label="Kitchen display board">
              {([
                { title: 'New', status: 'Received' as OrderStatus, action: 'Start preparing' },
                { title: 'In prep', status: 'Preparing' as OrderStatus, action: 'Mark ready' },
                { title: 'Ready', status: 'Ready' as OrderStatus, action: 'Mark served to table' },
              ]).map((column) => <div className="kitchen-column" key={column.title}><div className="kitchen-column-heading"><span>{column.title}</span><b>{orders.filter((order) => order.status === column.status).length}</b></div><div className="kitchen-cards">{orders.filter((order) => order.status === column.status).map((order) => <button className="kitchen-card" key={order.id} onClick={() => advanceOrder(order)}><span>TABLE {order.table}</span><b>#{order.id}</b><div>{order.items.map((item) => <small key={item.id}>{item.quantity} × {item.name}</small>)}</div>{order.note && <p>{order.note}</p>}<em>{column.action} <ArrowRight size={13} /></em></button>)}</div></div>)}
            </section>}
            {managerPage === 'summary' && <section className="manager-table-panel daily-summary">
              <div className="panel-heading"><div><span className="eyebrow">END-OF-DAY REPORT</span><h2>Daily summary</h2></div><div className="manager-panel-actions"><button className="outline-button" onClick={exportDailySummary}><Download size={15} /> Export CSV</button><button className="outline-button" onClick={() => window.print()}><Printer size={15} /> Print</button></div></div>
              <div className="summary-metrics"><Metric icon={<ReceiptText size={17} />} label="ORDERS" value={String(orders.length)} note="All recorded orders" tone="green" /><Metric icon={<WalletCards size={17} />} label="SALES" value={money(demoSalesToday)} note="Served order total" tone="amber" /><Metric icon={<Clock3 size={17} />} label="AVG. KITCHEN TIME" value="14 min" note="Pilot estimate" tone="blue" /></div>
              <div className="summary-grid"><div><span className="field-label">TOP DISHES</span>{[...new Map(orders.flatMap((order) => order.items).map((item) => [item.id, item])).values()].slice(0, 5).map((item) => <div className="summary-line" key={item.id}><span>{item.name}</span><b>{orders.flatMap((order) => order.items).filter((entry) => entry.id === item.id).reduce((sum, entry) => sum + entry.quantity, 0)} sold</b></div>)}</div><div><span className="field-label">SETTLEMENT MIX</span>{['Cash', 'Online demo', 'Hybrid · pay at counter'].map((payment) => <div className="summary-line" key={payment}><span>{payment}</span><b>{orders.filter((order) => order.payment.includes(payment)).length}</b></div>)}</div></div>
              <div className="record-table"><div className="record-table-heading"><span>Served today</span><b>{servedOrders.length} records</b></div><div className="record-table-head"><span>Order</span><span>Table</span><span>Items</span><span>Total</span><span>Served</span></div>{servedOrders.map((record) => <div className="record-table-row" key={record.id}><b>#{record.id}</b><span>{record.table}</span><span>{record.items.reduce((sum, item) => sum + item.quantity, 0)}</span><b>{money(record.total)}</b><span>{record.servedAt ? new Date(record.servedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : record.time}</span></div>)}{servedOrders.length === 0 && <div className="empty-state">No served orders recorded yet.</div>}</div>
            </section>}
            {managerPage === 'records' && staffRole === 'admin' && <section className="manager-table-panel records-page"><div className="panel-heading"><div><span className="eyebrow">ADMIN RECORDS</span><h2>All order records</h2></div><button className="outline-button" onClick={exportDailySummary}><Download size={15} /> Export all CSV</button></div><div className="record-table"><div className="record-table-head"><span>Order</span><span>Table</span><span>Status</span><span>Items</span><span>Total</span><span>Payment</span></div>{orders.map((record) => <div className="record-table-row" key={record.id}><b>#{record.id}</b><span>{record.table}</span><span className={`status-pill status-${record.status.toLowerCase()}`}>{record.status}</span><span>{record.items.reduce((sum, item) => sum + item.quantity, 0)}</span><b>{money(record.total)}</b><span>{record.payment}</span></div>)}{orders.length === 0 && <div className="empty-state">No order records yet.</div>}</div></section>}
            {managerPage === 'employees' && staffRole === 'admin' && <section className="manager-table-panel employee-management">
              <div className="panel-heading"><div><span className="eyebrow">SMALL TEAM · MAXIMUM 5</span><h2>Employee roster</h2></div><span className="availability-note">{employees.length} / 5 listed</span></div>
              <div className="demo-notice"><CircleHelp size={16} /><span>This local demo roster is for planning only. It does not create staff accounts, passwords, permissions, payroll, or employment records.</span></div>
              <form className="employee-add-form" onSubmit={addEmployee}>
                <label htmlFor="employee-name">Name</label><input id="employee-name" value={employeeDraft.name} maxLength={50} onChange={(event) => setEmployeeDraft((current) => ({ ...current, name: event.target.value }))} placeholder="Employee name" />
                <label htmlFor="employee-role">Role</label><select id="employee-role" value={employeeDraft.role} onChange={(event) => setEmployeeDraft((current) => ({ ...current, role: event.target.value as EmployeeRole }))}><option>Server</option><option>Kitchen</option><option>Manager</option></select>
                <button className="primary-button" type="submit" disabled={employees.length >= 5}><UserPlus size={16} /> Add employee</button>
              </form>
              <div className="employee-list">{employees.map((employee) => <article className={`employee-row ${employee.active ? '' : 'inactive'}`} key={employee.id}><span className="employee-avatar">{employee.name.trim().charAt(0).toUpperCase()}</span><div className="employee-details"><b>{employee.name}</b><span>{employee.role} · {employee.active ? 'Active' : 'Inactive'}</span></div><button className={`availability-toggle ${employee.active ? 'on' : ''}`} aria-pressed={employee.active} onClick={() => setEmployees((current) => current.map((entry) => entry.id === employee.id ? { ...entry, active: !entry.active } : entry))}><span />{employee.active ? 'Active' : 'Inactive'}</button><button className="manager-icon-button danger" aria-label={`Remove ${employee.name}`} onClick={() => setEmployees((current) => current.filter((entry) => entry.id !== employee.id))}><Trash2 size={15} /></button></article>)}{employees.length === 0 && <div className="empty-state">No employees added yet. Add up to five team members to keep a simple roster.</div>}</div>
            </section>}
            {managerPage === 'wifi' && <section className="manager-table-panel wifi-admin">
              <div className="panel-heading"><div><span className="eyebrow">GUEST INTERNET</span><h2>Free Wi-Fi settings</h2></div></div>
              <form className="wifi-settings-form" onSubmit={saveWifiConfig}>
                <label htmlFor="wifi-ssid">Wi-Fi network name</label><input id="wifi-ssid" value={wifiDraft.ssid} onChange={(event) => setWifiDraft((current) => ({ ...current, ssid: event.target.value }))} />
                <label htmlFor="wifi-password">Wi-Fi password</label><input id="wifi-password" type="text" value={wifiDraft.password} onChange={(event) => setWifiDraft((current) => ({ ...current, password: event.target.value }))} />
                <div className="demo-notice"><CircleHelp size={16} /><span>This changes the credentials used by the free Wi-Fi QR shown to guests. The demo stores settings in this browser.</span></div>
                <button className="primary-button" type="submit"><Wifi size={15} /> Save and sync Wi-Fi QR</button>
              </form>
              <div className="wifi-preview"><span className="eyebrow">CURRENT QR</span><QRCodeSVG value={`WIFI:T:WPA;S:${wifiConfig.ssid};P:${wifiConfig.password};;`} size={170} /><b>{wifiConfig.ssid}</b></div>
            </section>}
          </section>
        </main>
      )}

      {placeOrderOpen && <div className="modal-backdrop" onClick={() => setPlaceOrderOpen(false)}><section className="checkout-modal" role="dialog" aria-modal="true" aria-labelledby="place-order-title" onClick={(event) => event.stopPropagation()}><div className="modal-heading"><div><span className="eyebrow">TABLE {table} · SEND TO KITCHEN</span><h2 id="place-order-title">Place your order.</h2></div><button className="icon-button" onClick={() => setPlaceOrderOpen(false)} aria-label="Close place order"><X size={18} /></button></div><div className="checkout-items">{cart.map(({ item, quantity }) => <div key={item.id}><span>{quantity} × {item.name}</span><b>{money(item.price * quantity)}</b></div>)}</div><label className="field-label" htmlFor="order-note">Anything the kitchen should know?</label><textarea id="order-note" value={orderNote} onChange={(event) => setOrderNote(event.target.value)} placeholder="Allergies or a note for the kitchen" rows={2} /><div className="checkout-total"><span>Order total <small>Pay after you finish eating</small></span><b>{money(cartTotal)}</b></div><button className="primary-button checkout-submit" onClick={placeOrder}>Place order <ArrowRight size={17} /></button><p className="secure-note"><CheckCircle2 size={14} /> You can add more items later before checkout.</p></section></div>}
      {orderPlacedOpen && <div className="modal-backdrop" onClick={() => setOrderPlacedOpen(false)}><section className="waiter-modal order-success-modal" role="dialog" aria-modal="true" aria-labelledby="order-placed-title" onClick={(event) => event.stopPropagation()}><div className="order-success-icon"><CheckCircle2 size={31} /></div><div className="modal-heading"><div><span className="eyebrow">KITCHEN CONFIRMED</span><h2 id="order-placed-title">Order placed.</h2></div></div><p>Your items are with the kitchen. You can add more items at any time, then checkout later.</p><button className="primary-button checkout-submit" onClick={() => { setOrderPlacedOpen(false); setPage('track') }}>Track your order <ArrowRight size={16} /></button><button className="text-button" onClick={() => { setOrderPlacedOpen(false); setPage('menu') }}>Add more items</button></section></div>}
      {checkoutOpen && <div className="modal-backdrop" onClick={() => setCheckoutOpen(false)}>
        <section className="checkout-modal" role="dialog" aria-modal="true" aria-labelledby="checkout-title" onClick={(event) => event.stopPropagation()}>
          <div className="modal-heading"><div><span className="eyebrow">TABLE {table} · FINAL BILL</span><h2 id="checkout-title">Choose checkout.</h2></div><button className="icon-button" onClick={() => setCheckoutOpen(false)} aria-label="Close checkout"><X size={18} /></button></div>
          <div className="checkout-items">{tableBillOrders.flatMap((placedOrder) => placedOrder.items).map((item, index) => <div key={`${item.id}-${index}`}><span>{item.quantity} × {item.name}</span><b>{money(item.price * item.quantity)}</b></div>)}</div>
          <span className="field-label payment-label">HOW WOULD YOU LIKE TO CHECKOUT?</span>
          <div className="payment-options">{[
            { name: 'Cash payment', detail: 'Cash with your server', icon: <WalletCards size={17} /> },
            { name: 'Online payment', detail: 'Demo only · no charge processed', icon: <CreditCard size={17} /> },
            { name: 'Hybrid payment', detail: 'Half cash + half online', icon: <ArrowRight size={17} /> },
            { name: 'Split with friends', detail: 'Invite the table to contribute', icon: <UsersRound size={17} /> },
          ].map((option) => <button key={option.name} className={`payment-option ${paymentMethod === option.name ? 'selected' : ''}`} onClick={() => setPaymentMethod(option.name)}><span className="payment-icon">{option.icon}</span><span><b>{option.name}</b><small>{option.detail}</small></span><span className="radio-dot" /></button>)}</div>
          {paymentMethod === 'Hybrid payment' && <div className="hybrid-breakdown">
            <label htmlFor="hybrid-cash">Cash amount (NPR)</label>
            <input id="hybrid-cash" type="number" min="0" step="1" value={hybridCashInput} onChange={(event) => setHybridCashInput(event.target.value)} />
            <label htmlFor="hybrid-online">Online amount (NPR)</label>
            <input id="hybrid-online" type="number" min="0" step="1" value={hybridOnlineInput} onChange={(event) => setHybridOnlineInput(event.target.value)} />
            <small className={hybridAmountsValid ? '' : 'invalid'}>{hybridAmountsValid ? `Together: ${money(hybridCashAmount + hybridOnlineAmount)}` : `Cash + online must equal ${money(tablePlacedTotal)}`}</small>
          </div>}
          <div className="checkout-total"><span>Bill total <small>Final unpaid order total</small></span><b>{money(tablePlacedTotal)}</b></div>
          <button className="primary-button checkout-submit" disabled={paymentMethod === 'Hybrid payment' && !hybridAmountsValid} onClick={() => { if (paymentMethod === 'Split with friends') { setCheckoutOpen(false); setPage('group') } else checkoutActiveOrder() }}>{paymentMethod === 'Split with friends' ? 'Set up group split' : 'Confirm checkout'} <ArrowRight size={17} /></button>
          <p className="secure-note"><CheckCircle2 size={14} /> Checkout options are demo selections only.</p>
        </section>
      </div>}
      {wifiOpen && <div className="modal-backdrop" onClick={() => setWifiOpen(false)}><section className="checkout-modal wifi-modal" role="dialog" aria-modal="true" aria-labelledby="wifi-title" onClick={(event) => event.stopPropagation()}><div className="modal-heading"><div><span className="eyebrow">FREE GUEST INTERNET</span><h2 id="wifi-title">Connect to Wi-Fi.</h2></div><button className="icon-button" onClick={() => setWifiOpen(false)} aria-label="Close Wi-Fi access"><X size={18} /></button></div>{!wifiQrReady ? <form className="editor-form" onSubmit={saveWifiGuest}><label htmlFor="wifi-guest-name">Your name</label><input id="wifi-guest-name" required value={wifiGuest.name} onChange={(event) => setWifiGuest((current) => ({ ...current, name: event.target.value }))} /><label htmlFor="wifi-guest-location">Location / address</label><input id="wifi-guest-location" required value={wifiGuest.location} onChange={(event) => setWifiGuest((current) => ({ ...current, location: event.target.value }))} /><label htmlFor="wifi-guest-dob">Date of birth</label><input id="wifi-guest-dob" required type="date" value={wifiGuest.dob} onChange={(event) => setWifiGuest((current) => ({ ...current, dob: event.target.value }))} /><div className="demo-notice"><CircleHelp size={16} /><span>Demo only: your details stay in this browser and are not sent to a server.</span></div><button className="primary-button checkout-submit" type="submit">Generate Wi-Fi QR <QrCode size={16} /></button></form> : <div className="wifi-qr-result"><QRCodeSVG value={`WIFI:T:WPA;S:${wifiConfig.ssid};P:${wifiConfig.password};;`} size={210} /><b>{wifiConfig.ssid}</b><span>Guest: {wifiGuest.name} · {wifiGuest.location}</span><button className="outline-button" onClick={() => setWifiQrReady(false)}>Edit guest details</button></div>}</section></div>}
      {waiterOpen && <div className="modal-backdrop" onClick={() => setWaiterOpen(false)}><section className="waiter-modal" role="dialog" aria-modal="true" aria-labelledby="waiter-title" onClick={(event) => event.stopPropagation()}><div className="modal-heading"><div><span className="eyebrow">WE'RE RIGHT HERE</span><h2 id="waiter-title">How can we help?</h2></div><button className="icon-button" onClick={() => setWaiterOpen(false)} aria-label="Close request"><X size={18} /></button></div><p>Choose what you need and the team will come by table {table}.</p><label className="field-label" htmlFor="request-reason">YOUR REQUEST</label><select id="request-reason" value={waiterReason} onChange={(event) => setWaiterReason(event.target.value)}><option>A question about the menu</option><option>Extra napkins or cutlery</option><option>Water, please</option><option>Ready for the bill</option><option>Something else</option></select><button className="primary-button checkout-submit" onClick={createStaffRequest}>Send to our team <BellRing size={16} /></button></section></div>}
      {menuDraft && <div className="modal-backdrop" onClick={() => setMenuDraft(null)}><section className="menu-editor-modal" role="dialog" aria-modal="true" aria-labelledby="menu-editor-title" onClick={(event) => event.stopPropagation()}>
        <div className="modal-heading"><div><span className="eyebrow"><Leaf size={13} /> VEGETARIAN MENU</span><h2 id="menu-editor-title">{menuDraft.id ? 'Edit menu item' : 'Add menu item'}</h2></div><button className="icon-button" onClick={() => setMenuDraft(null)} aria-label="Close menu editor"><X size={18} /></button></div>
        <form className="editor-form" onSubmit={saveMenuItem}>
          <label htmlFor="menu-item-name">Item name</label><input id="menu-item-name" required maxLength={70} value={menuDraft.name} onChange={(event) => setMenuDraft({ ...menuDraft, name: event.target.value })} />
          <label htmlFor="menu-item-description">Description <span>Optional</span></label><textarea id="menu-item-description" maxLength={240} rows={3} placeholder="A short line about how it's made or served" value={menuDraft.description} onChange={(event) => setMenuDraft({ ...menuDraft, description: event.target.value })} />
          <div className="editor-field-row"><div><label htmlFor="menu-item-price">Price (NPR)</label><input id="menu-item-price" required type="number" min="1" step="1" value={menuDraft.price} onChange={(event) => setMenuDraft({ ...menuDraft, price: event.target.value })} /></div><div><label htmlFor="menu-item-category">Category</label><select id="menu-item-category" required value={menuDraft.category} onChange={(event) => setMenuDraft({ ...menuDraft, category: event.target.value })}>{[...menuCategories, ...(menuDraft.category && !menuCategories.includes(menuDraft.category) ? [menuDraft.category] : [])].map((entry) => <option key={entry} value={entry}>{entry}</option>)}</select></div></div>
          <div><span className="editor-image-label">Dish photo <span>Tap to pick · Optional</span></span><div className="editor-image-pick">{menuImagePresets.map((preset) => <button key={preset.label} type="button" aria-label={`Use ${preset.label} photo`} aria-pressed={menuDraft.image === preset.url} onClick={() => setMenuDraft({ ...menuDraft, image: menuDraft.image === preset.url ? '' : preset.url })}><img src={preset.url} alt="" loading="lazy" /><span>{preset.label}</span></button>)}</div><label className="editor-custom-image" htmlFor="menu-item-image">Custom photo URL <span>Optional</span></label><input id="menu-item-image" type="url" placeholder="https://…" value={menuImagePresets.some((preset) => preset.url === menuDraft.image) ? '' : menuDraft.image} onChange={(event) => setMenuDraft({ ...menuDraft, image: event.target.value })} /></div>
          <label htmlFor="menu-item-tag">Menu tag <span>Optional</span></label><input id="menu-item-tag" maxLength={30} placeholder="Guest favorite" value={menuDraft.tag} onChange={(event) => setMenuDraft({ ...menuDraft, tag: event.target.value })} />
          <label className="vegetarian-confirm"><input type="checkbox" required checked={menuDraft.vegetarianConfirmed} onChange={(event) => setMenuDraft({ ...menuDraft, vegetarianConfirmed: event.target.checked })} /><span>I confirm this dish is vegetarian.</span></label>
          <div className="editor-actions"><button className="outline-button" type="button" onClick={() => setMenuDraft(null)}>Cancel</button><button className="primary-button" type="submit">{menuDraft.id ? 'Save changes' : 'Add to menu'}</button></div>
        </form>
      </section></div>}
      {tableEditor && <div className="modal-backdrop" onClick={() => setTableEditor(null)}><section className="table-editor-modal" role="dialog" aria-modal="true" aria-labelledby="table-editor-title" onClick={(event) => event.stopPropagation()}>
        <div className="modal-heading"><div><span className="eyebrow">TABLE QR CODE</span><h2 id="table-editor-title">Change table number</h2></div><button className="icon-button" onClick={() => setTableEditor(null)} aria-label="Close table editor"><X size={18} /></button></div>
        <form className="editor-form" onSubmit={saveTableNumber}>
          <label htmlFor="table-number">Table number</label><input id="table-number" autoFocus required type="number" min="1" max={maxTableCount} step="1" value={tableEditor.nextNumber} onChange={(event) => setTableEditor({ ...tableEditor, nextNumber: event.target.value })} />
          <p>Changing a table number invalidates its old QR link. Print a new QR code after saving.</p>
          <div className="editor-actions"><button className="outline-button" type="button" onClick={() => setTableEditor(null)}>Cancel</button><button className="primary-button" type="submit">Save table</button></div>
        </form>
      </section></div>}
      {staffPasscodeOpen && <div className="modal-backdrop" onClick={() => setStaffPasscodeOpen(false)}><section className="waiter-modal" role="dialog" aria-modal="true" aria-labelledby="staff-passcode-title" onClick={(event) => event.stopPropagation()}>
        <div className="modal-heading"><div><span className="eyebrow">DEMO ONLY · NOT SECURE</span><h2 id="staff-passcode-title">Staff passcode</h2></div><button className="icon-button" onClick={() => setStaffPasscodeOpen(false)} aria-label="Close staff passcode"><X size={18} /></button></div>
        <div className="role-picker" aria-label="Choose staff role"><button className={staffRole === 'kitchen' ? 'selected' : ''} type="button" onClick={() => setStaffRole('kitchen')}><CookingPot size={16} /> Kitchen</button><button className={staffRole === 'admin' ? 'selected' : ''} type="button" onClick={() => setStaffRole('admin')}><LayoutDashboard size={16} /> Administrator</button></div>
        <form className="editor-form" onSubmit={unlockStaffWorkspace}><label htmlFor="staff-passcode">Demo passcode</label><input id="staff-passcode" type="password" value={staffPasscode} onChange={(event) => setStaffPasscode(event.target.value)} autoFocus /><p>Shared demo code (not a security control): <b>shambhavi-2026</b></p><button className="primary-button checkout-submit" type="submit">Open staff workspace <ArrowRight size={16} /></button></form>
        <div className="demo-notice staff-demo-warning"><CircleHelp size={16} /><span>Anyone using this app can access staff tools. Never use real operational or sensitive data here.</span></div>
      </section></div>}
      {confirmDialog && <div className="modal-backdrop" onClick={() => setConfirmDialog(null)}><section className="waiter-modal confirm-modal" role="dialog" aria-modal="true" aria-labelledby="confirm-dialog-title" onClick={(event) => event.stopPropagation()}><div className="modal-heading"><div><span className="eyebrow">PLEASE CONFIRM</span><h2 id="confirm-dialog-title">Are you sure?</h2></div></div><p>{confirmDialog.message}</p><div className="editor-actions"><button className="outline-button" type="button" onClick={() => setConfirmDialog(null)}>Cancel</button><button className="primary-button" type="button" onClick={() => { confirmDialog.action(); setConfirmDialog(null) }}>Confirm</button></div></section></div>}
      {toast && <div className="toast-message"><CheckCircle2 size={17} />{toast}</div>}
      <footer className="app-footer"><span>SHAMBHAVI EATERY <span className="footer-period">·</span> ITAHARI, NEPAL</span><span>MENU AND PRICES ARE DEMO CONTENT · PLEASE CONFIRM WITH STAFF.</span></footer>
    </div>
  )
}

function QuantityControl({ value, onMinus, onPlus }: { value: number; onMinus: () => void; onPlus: () => void }) {
  return <div className="quantity-control"><button onClick={onMinus} aria-label="Decrease quantity"><Minus size={13} /></button><span>{value}</span><button onClick={onPlus} aria-label="Increase quantity"><Plus size={13} /></button></div>
}

function Metric({ icon, label, value, note, tone }: { icon: React.ReactNode; label: string; value: string; note: string; tone: string }) {
  return <article className="metric-card"><span className={`metric-icon ${tone}`}>{icon}</span><span className="metric-label">{label}</span><strong>{value}</strong><small>{note}</small></article>
}

function OrderTracking({ order, orders, locale, onBrowse, onChangeQuantity, onCheckout }: { order?: Order; orders: Order[]; locale: Locale; onBrowse: () => void; onChangeQuantity: (orderId: string, itemId: string, change: number) => void; onCheckout: () => void }) {
  if (!order) return <section className="tracking-empty"><div className="empty-icon"><Clock3 size={23} /></div><span className="eyebrow">A LITTLE PATIENCE, PLEASE</span><h2>Nothing on the way yet.</h2><p>Your order updates will show up here once you've sent something to the kitchen.</p><button className="primary-button" onClick={onBrowse}>Explore the menu <ArrowRight size={16} /></button></section>
  const steps: OrderStatus[] = ['Received', 'Preparing', 'Ready', 'Served']
  const activeIndex = steps.indexOf(order.status)
  const displayedOrders = orders.length ? orders : [order]
  const displayedTotal = displayedOrders.reduce((total, entry) => total + entry.total, 0)
  const copyReviewLink = async () => {
    if (!googleReviewUrl) return
    await navigator.clipboard.writeText(googleReviewUrl)
  }
  return (
    <section className="tracking-layout">
      <div className="tracking-main">
        <span className="eyebrow"><span className="live-dot" /> ORDER #{order.id} · TABLE {order.table}</span>
        <h2>{order.status === 'Ready' ? 'Your order is ready.' : order.status === 'Served' ? 'Enjoy every bite.' : 'Good things are cooking.'}</h2>
        <p>We’ll keep this page up to date as your meal makes its way to you.</p>
        <div className="progress-track" aria-live="polite">{steps.map((step, index) => <div className={`progress-step ${index <= activeIndex ? 'done' : ''} ${index === activeIndex ? 'now' : ''}`} key={step}><span className="progress-marker">{index < activeIndex ? <Check size={14} /> : index + 1}</span><span>{step}</span></div>)}</div>
        <div className="tracking-estimate"><span className="estimate-icon"><Clock3 size={19} /></span><div><b>{order.status === 'Preparing' ? 'About 12 minutes' : order.status === 'Ready' ? 'Come on up' : 'We’ve got your order'}</b><span>{order.status === 'Preparing' ? 'Estimated kitchen time' : 'We’ll update this as soon as we can'}</span></div><ArrowDownRight size={17} /></div>
        {order.status === 'Served' && <div className="review-prompt"><span>{locale === 'ne' ? 'यो अनुभव कस्तो थियो?' : 'How was your visit?'}</span>{googleReviewUrl ? <><button className="outline-button" onClick={() => window.open(googleReviewUrl, '_blank', 'noopener,noreferrer')}><ExternalLink size={14} /> {uiText[locale].review}</button><button className="outline-button" onClick={copyReviewLink}><Copy size={14} /> Copy link</button></> : <p>Thank you for visiting Shambhavi Eatery.</p>}</div>}
      </div>
      <aside className="tracking-receipt">
        <div className="receipt-heading"><span>{displayedOrders.length > 1 ? 'TABLE BILL' : 'YOUR ORDER'}</span><b>{displayedOrders.length > 1 ? `${displayedOrders.length} orders` : `#${order.id}`}</b></div>
        {displayedOrders.map((entry) => <section className="tracking-order-group" key={entry.id}>
          <div className="tracking-order-heading"><b>Order #{entry.id}</b><span className={`status-pill status-${entry.status.toLowerCase()}`}>{entry.status}</span></div>
          {entry.status === 'Received' && <div className="receipt-edit-note">You can adjust quantities until the kitchen starts.</div>}
          {entry.items.map((item) => <div className="receipt-line" key={`${entry.id}-${item.id}`}><span>{item.quantity} × {item.name}</span><b>{money(item.price * item.quantity)}</b>{entry.status === 'Received' && <QuantityControl value={item.quantity} onMinus={() => onChangeQuantity(entry.id, item.id, -1)} onPlus={() => onChangeQuantity(entry.id, item.id, 1)} />}</div>)}
          {entry.note && <p className="kitchen-note"><span>YOUR NOTE</span>{entry.note}</p>}
        </section>)}
        <div className="receipt-total"><span>Total</span><b>{money(displayedTotal)}</b></div>
        {displayedOrders.some((entry) => entry.payment === 'Pay later') ? <button className="receipt-payment checkout-payment-button" onClick={onCheckout}><CheckCircle2 size={14} /> Pay later · Checkout <ArrowRight size={13} /></button> : <span className="receipt-payment"><CheckCircle2 size={14} /> {order.payment}</span>}
        <button className="text-button" onClick={onBrowse}><Plus size={15} /> Add something else</button>
      </aside>
    </section>
  )
}

export default App
