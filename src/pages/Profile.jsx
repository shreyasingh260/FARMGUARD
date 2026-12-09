/**
 * FarmGuard — Profile Page
 * Displays user and farm profile information with the ability to edit any details
 * and upload soil or farm verification documents.
 */
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  User,
  MapPin,
  Sprout,
  FileText,
  CheckCircle2,
  AlertCircle,
  Upload,
  Save,
  ArrowLeft,
  Calendar,
  Compass,
  Loader2,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { useLanguage } from '../i18n.jsx'
import { INDIAN_STATES, INDIAN_STATES_DISTRICTS } from '../data/indianLocations.js'
import { extractSoilReport } from '../services/mlApi.js'

const SOIL_TYPES = ['Clay', 'Loam', 'Sandy', 'Silty', 'Mixed']
const SOIL_DRAINAGES = ['Good', 'Average', 'Poor']
const CROP_TYPES = ['Rice', 'Maize', 'Wheat', 'Soybean', 'Cotton', 'Sugarcane', 'Other']
const GROWTH_STAGES = [
  'Sowing', 'Germination', 'Seedling', 'Vegetative',
  'Tillering', 'Flowering', 'Fruiting', 'Maturity', 'Harvest',
]
const SEASONS = ['Kharif', 'Rabi', 'Zaid', 'Year-round']

export default function ProfilePage() {
  const { user, farmer, saveFarmer } = useAuth()
  const { isHi } = useLanguage()
  const [editing, setEditing] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)

  // Editable form state initialized from current farmer profile or defaults
  const [formData, setFormData] = useState({
    farmerName: farmer?.farmerName || user?.name || '',
    state: farmer?.state || 'Uttar Pradesh',
    district: farmer?.district || 'Gorakhpur',
    village: farmer?.village || '',
    fieldName: farmer?.fieldName || 'Main Field',
    fieldArea: farmer?.fieldArea || '2.5',
    areaUnit: farmer?.areaUnit || 'ha',
    elevation: farmer?.elevation || '85',
    soilType: farmer?.soilType || 'Loam',
    soilDrainage: farmer?.soilDrainage || 'Average',
    soilPh: farmer?.soilPh || '6.5',
    crop: farmer?.crop || farmer?.cropType || 'Rice',
    growthStage: farmer?.growthStage || 'Vegetative',
    season: farmer?.season || 'Kharif',
    latitude: farmer?.latitude || '26.8467',
    longitude: farmer?.longitude || '80.9462',
    soilReportFileName: farmer?.soilReportFileName || null,
  })

  const [documentFile, setDocumentFile] = useState(null)
  const [extracting, setExtracting] = useState(false)
  const [extractNotice, setExtractNotice] = useState('')

  const handleChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }))
    setSaveSuccess(false)
  }

  const handleDocumentUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setDocumentFile(file)
    setExtractNotice('')
    setFormData((prev) => ({ ...prev, soilReportFileName: file.name }))

    // Automatically read and extract values from the document
    const reader = new FileReader()
    reader.onload = async () => {
      const base64Data = reader.result
      setExtracting(true)
      try {
        const res = await extractSoilReport(base64Data, file.name)
        if (res && res.extracted_data) {
          const d = res.extracted_data
          setFormData((prev) => ({
            ...prev,
            farmerName: d.farmer_name || prev.farmerName,
            state: d.state || prev.state,
            district: d.district || prev.district,
            village: d.village || prev.village,
            fieldName: d.field_name || prev.fieldName,
            fieldArea: d.field_area_ha != null ? String(d.field_area_ha) : prev.fieldArea,
            elevation: d.elevation_m != null ? String(d.elevation_m) : prev.elevation,
            soilPh: d.soil_ph != null ? String(d.soil_ph) : prev.soilPh,
            soilType: d.soil_type || prev.soilType,
            soilDrainage: d.soil_drainage || prev.soilDrainage,
            crop: d.crop || prev.crop,
            latitude: d.latitude != null ? String(d.latitude) : prev.latitude,
            longitude: d.longitude != null ? String(d.longitude) : prev.longitude,
            soilReportFileName: file.name,
          }))
          setEditing(true) // Automatically put in edit mode so farmer can review and confirm
          setExtractNotice('Document parsed! Parameters (State, District, Coordinates, Soil pH, Drainage, Crop) were automatically filled into your form below. Review and click "Save Profile Changes" to confirm.')
        }
      } catch (err) {
        setExtractNotice(`Uploaded document attached. Note: Automated extraction skipped (${err.message}). You can edit fields manually.`)
      } finally {
        setExtracting(false)
      }
    }
    reader.readAsDataURL(file)
  }

  const handleSave = (e) => {
    e.preventDefault()
    saveFarmer(formData)
    setEditing(false)
    setSaveSuccess(true)
    setTimeout(() => setSaveSuccess(false), 4000)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#14532D] tracking-tight">
            {isHi ? 'किसान प्रोफ़ाइल व खेत सेटिंग्स' : 'Farmer Profile & Field Settings'}
          </h1>
          <p className="mt-1 text-sm text-[#647067]">
            {isHi
              ? 'अपनी प्रोफ़ाइल जानकारी की समीक्षा करें, संपादित करें या सत्यापित मृदा परीक्षण रिपोर्ट अपलोड करें।'
              : 'Review, alter your profile data, or upload soil test reports for verified field management.'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {!editing ? (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="fg-btn-primary text-xs"
            >
              {isHi ? 'जानकारी संपादित करें' : 'Edit Information'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="fg-btn-outline text-xs"
            >
              {isHi ? 'रद्द करें' : 'Cancel'}
            </button>
          )}
        </div>
      </div>

      {saveSuccess && (
        <div className="p-4 rounded-xl bg-[#DCFCE7] border border-emerald-300 text-xs font-semibold text-[#14532D] flex items-center gap-2">
          <CheckCircle2 size={16} /> {isHi ? 'प्रोफ़ाइल और खेत का विवरण सफलतापूर्वक सहेजा गया!' : 'Profile and field records updated successfully!'}
        </div>
      )}

      {/* Account Info Card */}
      <div className="fg-card p-6 border border-[#E2EAE2] bg-white">
        <div className="flex items-center gap-4">
          <span className="grid h-16 w-16 place-items-center rounded-2xl bg-[#14532D] text-2xl font-black text-[#A7C4A0] shadow-sm">
            {formData.farmerName ? formData.farmerName.slice(0, 2).toUpperCase() : 'FG'}
          </span>
          <div>
            <h2 className="text-lg font-bold text-[#17231C]">{formData.farmerName || (isHi ? 'किसान खाता' : 'Farmer Account')}</h2>
            <p className="text-xs text-[#647067]">{user?.email || (isHi ? 'पंजीकृत खाता' : 'Registered account')}</p>
            <p className="text-[11px] text-[#228B45] font-semibold mt-1">
              {isHi ? 'खेत:' : 'Field:'} {formData.fieldName} · {formData.state}, {formData.district}
            </p>
          </div>
        </div>
      </div>

      {/* Profile Form (View or Edit mode) */}
      <form onSubmit={handleSave} className="space-y-6">
        
        {/* Section 1: Personal & Location Details */}
        <div className="fg-card p-6 border border-[#E2EAE2] bg-white">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[#E2EAE2]">
            <User size={18} className="text-[#228B45]" />
            <h3 className="font-bold text-sm text-[#14532D]">
              {isHi ? 'व्यक्तिगत व क्षेत्रीय विवरण' : 'Personal & Regional Details'}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="font-semibold text-[#17231C] block mb-1">
                {isHi ? 'किसान का पूरा नाम' : 'Farmer Full Name'}
              </label>
              {editing ? (
                <input
                  type="text"
                  required
                  className="fg-input"
                  value={formData.farmerName}
                  onChange={handleChange('farmerName')}
                />
              ) : (
                <p className="p-2.5 rounded-lg bg-[#FAFCFA] border border-[#E2EAE2] font-medium text-[#17231C]">
                  {formData.farmerName || '—'}
                </p>
              )}
            </div>

            <div>
              <label className="font-semibold text-[#17231C] block mb-1">
                {isHi ? 'गाँव या कस्बा' : 'Village or Locality'}
              </label>
              {editing ? (
                <input
                  type="text"
                  className="fg-input"
                  value={formData.village}
                  onChange={handleChange('village')}
                />
              ) : (
                <p className="p-2.5 rounded-lg bg-[#FAFCFA] border border-[#E2EAE2] font-medium text-[#17231C]">
                  {formData.village || '—'}
                </p>
              )}
            </div>

            {/* State Dropdown */}
            <div>
              <label className="font-semibold text-[#17231C] block mb-1">
                {isHi ? 'राज्य' : 'State'}
              </label>
              {editing ? (
                <select
                  required
                  className="fg-input"
                  value={formData.state}
                  onChange={(e) => {
                    const st = e.target.value
                    setFormData((prev) => ({ ...prev, state: st, district: '' }))
                  }}
                >
                  <option value="">{isHi ? 'राज्य चुनें' : 'Select State'}</option>
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              ) : (
                <p className="p-2.5 rounded-lg bg-[#FAFCFA] border border-[#E2EAE2] font-medium text-[#17231C]">
                  {formData.state || '—'}
                </p>
              )}
            </div>

            {/* District Dropdown */}
            <div>
              <label className="font-semibold text-[#17231C] block mb-1">
                {isHi ? 'ज़िला' : 'District'}
              </label>
              {editing ? (
                <select
                  required
                  className="fg-input"
                  value={formData.district}
                  onChange={handleChange('district')}
                  disabled={!formData.state}
                >
                  <option value="">{formData.state ? (isHi ? 'ज़िला चुनें' : 'Select District') : (isHi ? 'पहले राज्य चुनें' : 'First choose state')}</option>
                  {(INDIAN_STATES_DISTRICTS[formData.state] || []).map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              ) : (
                <p className="p-2.5 rounded-lg bg-[#FAFCFA] border border-[#E2EAE2] font-medium text-[#17231C]">
                  {formData.district || '—'}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Section 2: Farm & Field Properties */}
        <div className="fg-card p-6 border border-[#E2EAE2] bg-white">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[#E2EAE2]">
            <Sprout size={18} className="text-[#228B45]" />
            <h3 className="font-bold text-sm text-[#14532D]">
              {isHi ? 'खेत कृषि व मृदा विवरण' : 'Field Agronomics & Soil'}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="font-semibold text-[#17231C] block mb-1">
                {isHi ? 'खेत का नाम' : 'Field Name'}
              </label>
              {editing ? (
                <input
                  type="text"
                  required
                  className="fg-input"
                  value={formData.fieldName}
                  onChange={handleChange('fieldName')}
                />
              ) : (
                <p className="p-2.5 rounded-lg bg-[#FAFCFA] border border-[#E2EAE2] font-medium text-[#17231C]">
                  {formData.fieldName}
                </p>
              )}
            </div>

            <div>
              <label className="font-semibold text-[#17231C] block mb-1">
                {isHi ? `क्षेत्रफल (${formData.areaUnit || 'ha'})` : `Area (${formData.areaUnit || 'ha'})`}
              </label>
              {editing ? (
                <input
                  type="number"
                  step="0.1"
                  required
                  className="fg-input"
                  value={formData.fieldArea}
                  onChange={handleChange('fieldArea')}
                />
              ) : (
                <p className="p-2.5 rounded-lg bg-[#FAFCFA] border border-[#E2EAE2] font-medium text-[#17231C]">
                  {formData.fieldArea} {formData.areaUnit || 'ha'}
                </p>
              )}
            </div>

            <div>
              <label className="font-semibold text-[#17231C] block mb-1">
                {isHi ? 'ऊँचाई (मीटर)' : 'Elevation (metres)'}
              </label>
              {editing ? (
                <input
                  type="number"
                  step="1"
                  className="fg-input"
                  value={formData.elevation}
                  onChange={handleChange('elevation')}
                />
              ) : (
                <p className="p-2.5 rounded-lg bg-[#FAFCFA] border border-[#E2EAE2] font-medium text-[#17231C]">
                  {formData.elevation} m
                </p>
              )}
            </div>

            <div>
              <label className="font-semibold text-[#17231C] block mb-1">
                {isHi ? 'मृदा का प्रकार' : 'Soil Type'}
              </label>
              {editing ? (
                <select
                  className="fg-input"
                  value={formData.soilType}
                  onChange={handleChange('soilType')}
                >
                  {SOIL_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              ) : (
                <p className="p-2.5 rounded-lg bg-[#FAFCFA] border border-[#E2EAE2] font-medium text-[#17231C]">
                  {formData.soilType}
                </p>
              )}
            </div>

            <div>
              <label className="font-semibold text-[#17231C] block mb-1">
                {isHi ? 'मृदा जल निकासी' : 'Soil Drainage'}
              </label>
              {editing ? (
                <select
                  className="fg-input"
                  value={formData.soilDrainage}
                  onChange={handleChange('soilDrainage')}
                >
                  {SOIL_DRAINAGES.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              ) : (
                <p className="p-2.5 rounded-lg bg-[#FAFCFA] border border-[#E2EAE2] font-medium text-[#17231C]">
                  {formData.soilDrainage}
                </p>
              )}
            </div>

            <div>
              <label className="font-semibold text-[#17231C] block mb-1">
                {isHi ? 'मृदा pH मान' : 'Soil pH'}
              </label>
              {editing ? (
                <input
                  type="number"
                  step="0.1"
                  min="3"
                  max="10"
                  className="fg-input"
                  value={formData.soilPh}
                  onChange={handleChange('soilPh')}
                />
              ) : (
                <p className="p-2.5 rounded-lg bg-[#FAFCFA] border border-[#E2EAE2] font-medium text-[#17231C]">
                  {formData.soilPh}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Section 3: Crop Details */}
        <div className="fg-card p-6 border border-[#E2EAE2] bg-white">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[#E2EAE2]">
            <Calendar size={18} className="text-[#228B45]" />
            <h3 className="font-bold text-sm text-[#14532D]">
              {isHi ? 'फसल की खेती' : 'Crop Cultivation'}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="font-semibold text-[#17231C] block mb-1">
                {isHi ? 'फसल का प्रकार' : 'Crop Type'}
              </label>
              {editing ? (
                <select
                  className="fg-input"
                  value={formData.crop}
                  onChange={handleChange('crop')}
                >
                  {CROP_TYPES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              ) : (
                <p className="p-2.5 rounded-lg bg-[#FAFCFA] border border-[#E2EAE2] font-medium text-[#17231C]">
                  {formData.crop}
                </p>
              )}
            </div>

            <div>
              <label className="font-semibold text-[#17231C] block mb-1">
                {isHi ? 'वृद्धि अवस्था' : 'Growth Stage'}
              </label>
              {editing ? (
                <select
                  className="fg-input"
                  value={formData.growthStage}
                  onChange={handleChange('growthStage')}
                >
                  {GROWTH_STAGES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              ) : (
                <p className="p-2.5 rounded-lg bg-[#FAFCFA] border border-[#E2EAE2] font-medium text-[#17231C]">
                  {formData.growthStage}
                </p>
              )}
            </div>

            <div>
              <label className="font-semibold text-[#17231C] block mb-1">
                {isHi ? 'ऋतु / मौसम' : 'Season'}
              </label>
              {editing ? (
                <select
                  className="fg-input"
                  value={formData.season}
                  onChange={handleChange('season')}
                >
                  {SEASONS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              ) : (
                <p className="p-2.5 rounded-lg bg-[#FAFCFA] border border-[#E2EAE2] font-medium text-[#17231C]">
                  {formData.season}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Section 4: Coordinates & Automated Weather Link */}
        <div className="fg-card p-6 border border-[#E2EAE2] bg-white">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[#E2EAE2]">
            <Compass size={18} className="text-[#228B45]" />
            <h3 className="font-bold text-sm text-[#14532D]">
              {isHi ? 'खेत के भौगोलिक निर्देशांक (स्वचालित मौसम व AQI हेतु)' : 'Field Geographic Coordinates (For Auto-Weather & AQI)'}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="font-semibold text-[#17231C] block mb-1">
                {isHi ? 'अक्षांश / Latitude (°)' : 'Latitude (°)'}
              </label>
              {editing ? (
                <input
                  type="number"
                  step="any"
                  required
                  className="fg-input"
                  value={formData.latitude}
                  onChange={handleChange('latitude')}
                />
              ) : (
                <p className="p-2.5 rounded-lg bg-[#FAFCFA] border border-[#E2EAE2] font-mono text-[#17231C]">
                  {formData.latitude}°
                </p>
              )}
            </div>

            <div>
              <label className="font-semibold text-[#17231C] block mb-1">
                {isHi ? 'देशांतर / Longitude (°)' : 'Longitude (°)'}
              </label>
              {editing ? (
                <input
                  type="number"
                  step="any"
                  required
                  className="fg-input"
                  value={formData.longitude}
                  onChange={handleChange('longitude')}
                />
              ) : (
                <p className="p-2.5 rounded-lg bg-[#FAFCFA] border border-[#E2EAE2] font-mono text-[#17231C]">
                  {formData.longitude}°
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Section 5: Document Upload Option */}
        <div className="fg-card p-6 border border-[#E2EAE2] bg-white">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[#E2EAE2]">
            <FileText size={18} className="text-[#228B45]" />
            <h3 className="font-bold text-sm text-[#14532D]">
              {isHi ? 'मृदा स्वास्थ्य कार्ड व खेत दस्तावेज' : 'Soil Health Card & Farm Verification Documents'}
            </h3>
          </div>

          <div className="space-y-3">
            <p className="text-xs text-[#647067]">
              {isHi
                ? 'अपना आधिकारिक मृदा स्वास्थ्य कार्ड, प्रयोगशाला परीक्षण रिपोर्ट या भू-अभिलेख संलग्न करें (PDF, JPEG, PNG)।'
                : 'Attach your official Soil Health Card, Soil Test Laboratory report, or land record (PDF, JPEG, PNG).'}
            </p>

            <div className="border-2 border-dashed border-[#E2EAE2] rounded-xl p-5 text-center bg-[#FAFCFA] hover:border-[#228B45] transition">
              <input
                type="file"
                id="doc-upload"
                accept=".pdf,.png,.jpg,.jpeg"
                onChange={handleDocumentUpload}
                className="hidden"
              />
              <label htmlFor="doc-upload" className="cursor-pointer block space-y-2">
                {extracting ? (
                  <div className="flex flex-col items-center justify-center py-2 text-[#228B45]">
                    <Loader2 size={24} className="animate-spin mb-2" />
                    <span className="text-xs font-bold">
                      {isHi ? 'दस्तावेज़ से मापदंड स्कैन व निकाले जा रहे हैं...' : 'Scanning & Extracting Parameters from Document...'}
                    </span>
                  </div>
                ) : (
                  <>
                    <Upload size={22} className="mx-auto text-[#228B45]" />
                    <span className="text-xs font-bold text-[#14532D] block">
                      {documentFile ? documentFile.name : formData.soilReportFileName || (isHi ? 'अपलोड करने के लिए दस्तावेज़ चुनें' : 'Choose Document to Upload')}
                    </span>
                    <span className="text-[11px] text-[#647067] block">
                      {isHi ? 'समर्थित प्रारूप: PDF, PNG, JPG (10MB तक)' : 'Supported formats: PDF, PNG, JPG (up to 10MB)'}
                    </span>
                  </>
                )}
              </label>
            </div>

            {extractNotice && (
              <div className="p-3.5 rounded-xl bg-[#DCFCE7]/70 border border-emerald-300 text-xs text-[#14532D] flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-[#228B45] shrink-0 mt-0.5" />
                <p className="font-semibold leading-relaxed">{extractNotice}</p>
              </div>
            )}

            {formData.soilReportFileName && (
              <div className="p-3 rounded-lg bg-[#F0F7EF] border border-emerald-200 text-xs text-[#14532D] flex items-center justify-between">
                <span className="font-semibold flex items-center gap-2">
                  <FileText size={15} /> {formData.soilReportFileName}
                </span>
                <span className="text-[10px] bg-white px-2 py-0.5 rounded-full font-bold">
                  {isHi ? 'संलग्न व विश्लेषित' : 'Attached & Parsed'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Submit button when editing */}
        {editing && (
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="fg-btn-outline text-xs px-6"
            >
              {isHi ? 'रद्द करें' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="fg-btn-primary text-xs px-6"
            >
              <Save size={14} /> {isHi ? 'बदलाव सहेजें' : 'Save Profile Changes'}
            </button>
          </div>
        )}
      </form>
    </div>
  )
}
