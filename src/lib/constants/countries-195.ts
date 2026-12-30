export interface Country195Record {
  name: string;
  alpha2: string;
  alpha3: string;
  flag: string;
  currencyCode: string;
  currencyName: string;
  currencySymbol: string;
  currencyDecimals: 0 | 2 | 3;
  callingCode: string;
  secondaryCurrencies?: string[];
}

export interface SovereignCurrencyRecord {
  code: string;
  name: string;
  symbol: string;
  decimals: 0 | 2 | 3;
}

export const COUNTRIES_195: Country195Record[] = [
  {
    "name": "Afghanistan",
    "alpha2": "AF",
    "alpha3": "AFG",
    "flag": "🇦🇫",
    "currencyCode": "AFN",
    "currencyName": "Afghan Afghani",
    "currencySymbol": "؋",
    "currencyDecimals": 2,
    "callingCode": "+93"
  },
  {
    "name": "Albania",
    "alpha2": "AL",
    "alpha3": "ALB",
    "flag": "🇦🇱",
    "currencyCode": "ALL",
    "currencyName": "Albanian Lek",
    "currencySymbol": "L",
    "currencyDecimals": 2,
    "callingCode": "+355"
  },
  {
    "name": "Algeria",
    "alpha2": "DZ",
    "alpha3": "DZA",
    "flag": "🇩🇿",
    "currencyCode": "DZD",
    "currencyName": "Algerian Dinar",
    "currencySymbol": "دج",
    "currencyDecimals": 2,
    "callingCode": "+213"
  },
  {
    "name": "Andorra",
    "alpha2": "AD",
    "alpha3": "AND",
    "flag": "🇦🇩",
    "currencyCode": "EUR",
    "currencyName": "Euro",
    "currencySymbol": "€",
    "currencyDecimals": 2,
    "callingCode": "+376"
  },
  {
    "name": "Angola",
    "alpha2": "AO",
    "alpha3": "AGO",
    "flag": "🇦🇴",
    "currencyCode": "AOA",
    "currencyName": "Angolan Kwanza",
    "currencySymbol": "Kz",
    "currencyDecimals": 2,
    "callingCode": "+244"
  },
  {
    "name": "Antigua and Barbuda",
    "alpha2": "AG",
    "alpha3": "ATG",
    "flag": "🇦🇬",
    "currencyCode": "XCD",
    "currencyName": "East Caribbean Dollar",
    "currencySymbol": "EC$",
    "currencyDecimals": 2,
    "callingCode": "+1"
  },
  {
    "name": "Argentina",
    "alpha2": "AR",
    "alpha3": "ARG",
    "flag": "🇦🇷",
    "currencyCode": "ARS",
    "currencyName": "Argentine Peso",
    "currencySymbol": "$",
    "currencyDecimals": 2,
    "callingCode": "+54"
  },
  {
    "name": "Armenia",
    "alpha2": "AM",
    "alpha3": "ARM",
    "flag": "🇦🇲",
    "currencyCode": "AMD",
    "currencyName": "Armenian Dram",
    "currencySymbol": "֏",
    "currencyDecimals": 2,
    "callingCode": "+374"
  },
  {
    "name": "Australia",
    "alpha2": "AU",
    "alpha3": "AUS",
    "flag": "🇦🇺",
    "currencyCode": "AUD",
    "currencyName": "Australian Dollar",
    "currencySymbol": "A$",
    "currencyDecimals": 2,
    "callingCode": "+61"
  },
  {
    "name": "Austria",
    "alpha2": "AT",
    "alpha3": "AUT",
    "flag": "🇦🇹",
    "currencyCode": "EUR",
    "currencyName": "Euro",
    "currencySymbol": "€",
    "currencyDecimals": 2,
    "callingCode": "+43"
  },
  {
    "name": "Azerbaijan",
    "alpha2": "AZ",
    "alpha3": "AZE",
    "flag": "🇦🇿",
    "currencyCode": "AZN",
    "currencyName": "Azerbaijani Manat",
    "currencySymbol": "₼",
    "currencyDecimals": 2,
    "callingCode": "+994"
  },
  {
    "name": "Bahamas",
    "alpha2": "BS",
    "alpha3": "BHS",
    "flag": "🇧🇸",
    "currencyCode": "BSD",
    "currencyName": "Bahamian Dollar",
    "currencySymbol": "B$",
    "currencyDecimals": 2,
    "callingCode": "+1",
    "secondaryCurrencies": [
      "USD"
    ]
  },
  {
    "name": "Bahrain",
    "alpha2": "BH",
    "alpha3": "BHR",
    "flag": "🇧🇭",
    "currencyCode": "BHD",
    "currencyName": "Bahraini Dinar",
    "currencySymbol": ".د.ب",
    "currencyDecimals": 3,
    "callingCode": "+973"
  },
  {
    "name": "Bangladesh",
    "alpha2": "BD",
    "alpha3": "BGD",
    "flag": "🇧🇩",
    "currencyCode": "BDT",
    "currencyName": "Bangladeshi Taka",
    "currencySymbol": "৳",
    "currencyDecimals": 2,
    "callingCode": "+880"
  },
  {
    "name": "Barbados",
    "alpha2": "BB",
    "alpha3": "BRB",
    "flag": "🇧🇧",
    "currencyCode": "BBD",
    "currencyName": "Barbadian Dollar",
    "currencySymbol": "Bds$",
    "currencyDecimals": 2,
    "callingCode": "+1"
  },
  {
    "name": "Belarus",
    "alpha2": "BY",
    "alpha3": "BLR",
    "flag": "🇧🇾",
    "currencyCode": "BYN",
    "currencyName": "Belarusian Ruble",
    "currencySymbol": "Br",
    "currencyDecimals": 2,
    "callingCode": "+375"
  },
  {
    "name": "Belgium",
    "alpha2": "BE",
    "alpha3": "BEL",
    "flag": "🇧🇪",
    "currencyCode": "EUR",
    "currencyName": "Euro",
    "currencySymbol": "€",
    "currencyDecimals": 2,
    "callingCode": "+32"
  },
  {
    "name": "Belize",
    "alpha2": "BZ",
    "alpha3": "BLZ",
    "flag": "🇧🇿",
    "currencyCode": "BZD",
    "currencyName": "Belize Dollar",
    "currencySymbol": "BZ$",
    "currencyDecimals": 2,
    "callingCode": "+501"
  },
  {
    "name": "Benin",
    "alpha2": "BJ",
    "alpha3": "BEN",
    "flag": "🇧🇯",
    "currencyCode": "XOF",
    "currencyName": "West African CFA Franc",
    "currencySymbol": "CFA",
    "currencyDecimals": 0,
    "callingCode": "+229"
  },
  {
    "name": "Bhutan",
    "alpha2": "BT",
    "alpha3": "BTN",
    "flag": "🇧🇹",
    "currencyCode": "BTN",
    "currencyName": "Bhutanese Ngultrum",
    "currencySymbol": "Nu.",
    "currencyDecimals": 2,
    "callingCode": "+975",
    "secondaryCurrencies": [
      "INR"
    ]
  },
  {
    "name": "Bolivia",
    "alpha2": "BO",
    "alpha3": "BOL",
    "flag": "🇧🇴",
    "currencyCode": "BOB",
    "currencyName": "Bolivian Boliviano",
    "currencySymbol": "Bs.",
    "currencyDecimals": 2,
    "callingCode": "+591"
  },
  {
    "name": "Bosnia and Herzegovina",
    "alpha2": "BA",
    "alpha3": "BIH",
    "flag": "🇧🇦",
    "currencyCode": "BAM",
    "currencyName": "Bosnia-Herzegovina Convertible Mark",
    "currencySymbol": "KM",
    "currencyDecimals": 2,
    "callingCode": "+387"
  },
  {
    "name": "Botswana",
    "alpha2": "BW",
    "alpha3": "BWA",
    "flag": "🇧🇼",
    "currencyCode": "BWP",
    "currencyName": "Botswanan Pula",
    "currencySymbol": "P",
    "currencyDecimals": 2,
    "callingCode": "+267"
  },
  {
    "name": "Brazil",
    "alpha2": "BR",
    "alpha3": "BRA",
    "flag": "🇧🇷",
    "currencyCode": "BRL",
    "currencyName": "Brazilian Real",
    "currencySymbol": "R$",
    "currencyDecimals": 2,
    "callingCode": "+55"
  },
  {
    "name": "Brunei Darussalam",
    "alpha2": "BN",
    "alpha3": "BRN",
    "flag": "🇧🇳",
    "currencyCode": "BND",
    "currencyName": "Brunei Dollar",
    "currencySymbol": "B$",
    "currencyDecimals": 2,
    "callingCode": "+673",
    "secondaryCurrencies": [
      "SGD"
    ]
  },
  {
    "name": "Bulgaria",
    "alpha2": "BG",
    "alpha3": "BGR",
    "flag": "🇧🇬",
    "currencyCode": "BGN",
    "currencyName": "Bulgarian Lev",
    "currencySymbol": "лв",
    "currencyDecimals": 2,
    "callingCode": "+359"
  },
  {
    "name": "Burkina Faso",
    "alpha2": "BF",
    "alpha3": "BFA",
    "flag": "🇧🇫",
    "currencyCode": "XOF",
    "currencyName": "West African CFA Franc",
    "currencySymbol": "CFA",
    "currencyDecimals": 0,
    "callingCode": "+226"
  },
  {
    "name": "Burundi",
    "alpha2": "BI",
    "alpha3": "BDI",
    "flag": "🇧🇮",
    "currencyCode": "BIF",
    "currencyName": "Burundian Franc",
    "currencySymbol": "FBu",
    "currencyDecimals": 0,
    "callingCode": "+257"
  },
  {
    "name": "Cabo Verde",
    "alpha2": "CV",
    "alpha3": "CPV",
    "flag": "🇨🇻",
    "currencyCode": "CVE",
    "currencyName": "Cape Verdean Escudo",
    "currencySymbol": "$",
    "currencyDecimals": 2,
    "callingCode": "+238"
  },
  {
    "name": "Cambodia",
    "alpha2": "KH",
    "alpha3": "KHM",
    "flag": "🇰🇭",
    "currencyCode": "KHR",
    "currencyName": "Cambodian Riel",
    "currencySymbol": "៛",
    "currencyDecimals": 2,
    "callingCode": "+855",
    "secondaryCurrencies": [
      "USD"
    ]
  },
  {
    "name": "Cameroon",
    "alpha2": "CM",
    "alpha3": "CMR",
    "flag": "🇨🇲",
    "currencyCode": "XAF",
    "currencyName": "Central African CFA Franc",
    "currencySymbol": "FCFA",
    "currencyDecimals": 0,
    "callingCode": "+237"
  },
  {
    "name": "Canada",
    "alpha2": "CA",
    "alpha3": "CAN",
    "flag": "🇨🇦",
    "currencyCode": "CAD",
    "currencyName": "Canadian Dollar",
    "currencySymbol": "C$",
    "currencyDecimals": 2,
    "callingCode": "+1"
  },
  {
    "name": "Central African Republic",
    "alpha2": "CF",
    "alpha3": "CAF",
    "flag": "🇨🇫",
    "currencyCode": "XAF",
    "currencyName": "Central African CFA Franc",
    "currencySymbol": "FCFA",
    "currencyDecimals": 0,
    "callingCode": "+236"
  },
  {
    "name": "Chad",
    "alpha2": "TD",
    "alpha3": "TCD",
    "flag": "🇹🇩",
    "currencyCode": "XAF",
    "currencyName": "Central African CFA Franc",
    "currencySymbol": "FCFA",
    "currencyDecimals": 0,
    "callingCode": "+235"
  },
  {
    "name": "Chile",
    "alpha2": "CL",
    "alpha3": "CHL",
    "flag": "🇨🇱",
    "currencyCode": "CLP",
    "currencyName": "Chilean Peso",
    "currencySymbol": "$",
    "currencyDecimals": 0,
    "callingCode": "+56"
  },
  {
    "name": "China",
    "alpha2": "CN",
    "alpha3": "CHN",
    "flag": "🇨🇳",
    "currencyCode": "CNY",
    "currencyName": "Chinese Yuan",
    "currencySymbol": "¥",
    "currencyDecimals": 2,
    "callingCode": "+86"
  },
  {
    "name": "Colombia",
    "alpha2": "CO",
    "alpha3": "COL",
    "flag": "🇨🇴",
    "currencyCode": "COP",
    "currencyName": "Colombian Peso",
    "currencySymbol": "$",
    "currencyDecimals": 2,
    "callingCode": "+57"
  },
  {
    "name": "Comoros",
    "alpha2": "KM",
    "alpha3": "COM",
    "flag": "🇰🇲",
    "currencyCode": "KMF",
    "currencyName": "Comorian Franc",
    "currencySymbol": "CF",
    "currencyDecimals": 0,
    "callingCode": "+269"
  },
  {
    "name": "Congo",
    "alpha2": "CG",
    "alpha3": "COG",
    "flag": "🇨🇬",
    "currencyCode": "XAF",
    "currencyName": "Central African CFA Franc",
    "currencySymbol": "FCFA",
    "currencyDecimals": 0,
    "callingCode": "+242"
  },
  {
    "name": "Costa Rica",
    "alpha2": "CR",
    "alpha3": "CRI",
    "flag": "🇨🇷",
    "currencyCode": "CRC",
    "currencyName": "Costa Rican Colón",
    "currencySymbol": "₡",
    "currencyDecimals": 2,
    "callingCode": "+506"
  },
  {
    "name": "Côte d'Ivoire",
    "alpha2": "CI",
    "alpha3": "CIV",
    "flag": "🇨🇮",
    "currencyCode": "XOF",
    "currencyName": "West African CFA Franc",
    "currencySymbol": "CFA",
    "currencyDecimals": 0,
    "callingCode": "+225"
  },
  {
    "name": "Croatia",
    "alpha2": "HR",
    "alpha3": "HRV",
    "flag": "🇭🇷",
    "currencyCode": "EUR",
    "currencyName": "Euro",
    "currencySymbol": "€",
    "currencyDecimals": 2,
    "callingCode": "+385"
  },
  {
    "name": "Cuba",
    "alpha2": "CU",
    "alpha3": "CUB",
    "flag": "🇨🇺",
    "currencyCode": "CUP",
    "currencyName": "Cuban Peso",
    "currencySymbol": "$",
    "currencyDecimals": 2,
    "callingCode": "+53",
    "secondaryCurrencies": [
      "USD",
      "EUR"
    ]
  },
  {
    "name": "Cyprus",
    "alpha2": "CY",
    "alpha3": "CYP",
    "flag": "🇨🇾",
    "currencyCode": "EUR",
    "currencyName": "Euro",
    "currencySymbol": "€",
    "currencyDecimals": 2,
    "callingCode": "+357"
  },
  {
    "name": "Czechia",
    "alpha2": "CZ",
    "alpha3": "CZE",
    "flag": "🇨🇿",
    "currencyCode": "CZK",
    "currencyName": "Czech Koruna",
    "currencySymbol": "Kč",
    "currencyDecimals": 2,
    "callingCode": "+420"
  },
  {
    "name": "Democratic People's Republic of Korea",
    "alpha2": "KP",
    "alpha3": "PRK",
    "flag": "🇰🇵",
    "currencyCode": "KPW",
    "currencyName": "North Korean Won",
    "currencySymbol": "₩",
    "currencyDecimals": 2,
    "callingCode": "+850"
  },
  {
    "name": "Democratic Republic of the Congo",
    "alpha2": "CD",
    "alpha3": "COD",
    "flag": "🇨🇩",
    "currencyCode": "CDF",
    "currencyName": "Congolese Franc",
    "currencySymbol": "FC",
    "currencyDecimals": 2,
    "callingCode": "+243"
  },
  {
    "name": "Denmark",
    "alpha2": "DK",
    "alpha3": "DNK",
    "flag": "🇩🇰",
    "currencyCode": "DKK",
    "currencyName": "Danish Krone",
    "currencySymbol": "kr",
    "currencyDecimals": 2,
    "callingCode": "+45"
  },
  {
    "name": "Djibouti",
    "alpha2": "DJ",
    "alpha3": "DJI",
    "flag": "🇩🇯",
    "currencyCode": "DJF",
    "currencyName": "Djiboutian Franc",
    "currencySymbol": "Fdj",
    "currencyDecimals": 0,
    "callingCode": "+253"
  },
  {
    "name": "Dominica",
    "alpha2": "DM",
    "alpha3": "DMA",
    "flag": "🇩🇲",
    "currencyCode": "XCD",
    "currencyName": "East Caribbean Dollar",
    "currencySymbol": "EC$",
    "currencyDecimals": 2,
    "callingCode": "+1"
  },
  {
    "name": "Dominican Republic",
    "alpha2": "DO",
    "alpha3": "DOM",
    "flag": "🇩🇴",
    "currencyCode": "DOP",
    "currencyName": "Dominican Peso",
    "currencySymbol": "RD$",
    "currencyDecimals": 2,
    "callingCode": "+1"
  },
  {
    "name": "Ecuador",
    "alpha2": "EC",
    "alpha3": "ECU",
    "flag": "🇪🇨",
    "currencyCode": "USD",
    "currencyName": "US Dollar",
    "currencySymbol": "$",
    "currencyDecimals": 2,
    "callingCode": "+593"
  },
  {
    "name": "Egypt",
    "alpha2": "EG",
    "alpha3": "EGY",
    "flag": "🇪🇬",
    "currencyCode": "EGP",
    "currencyName": "Egyptian Pound",
    "currencySymbol": "£",
    "currencyDecimals": 2,
    "callingCode": "+20"
  },
  {
    "name": "El Salvador",
    "alpha2": "SV",
    "alpha3": "SLV",
    "flag": "🇸🇻",
    "currencyCode": "USD",
    "currencyName": "US Dollar",
    "currencySymbol": "$",
    "currencyDecimals": 2,
    "callingCode": "+503"
  },
  {
    "name": "Equatorial Guinea",
    "alpha2": "GQ",
    "alpha3": "GNQ",
    "flag": "🇬🇶",
    "currencyCode": "XAF",
    "currencyName": "Central African CFA Franc",
    "currencySymbol": "FCFA",
    "currencyDecimals": 0,
    "callingCode": "+240"
  },
  {
    "name": "Eritrea",
    "alpha2": "ER",
    "alpha3": "ERI",
    "flag": "🇪🇷",
    "currencyCode": "ERN",
    "currencyName": "Eritrean Nakfa",
    "currencySymbol": "Nfk",
    "currencyDecimals": 2,
    "callingCode": "+291"
  },
  {
    "name": "Estonia",
    "alpha2": "EE",
    "alpha3": "EST",
    "flag": "🇪🇪",
    "currencyCode": "EUR",
    "currencyName": "Euro",
    "currencySymbol": "€",
    "currencyDecimals": 2,
    "callingCode": "+372"
  },
  {
    "name": "Eswatini",
    "alpha2": "SZ",
    "alpha3": "SWZ",
    "flag": "🇸🇿",
    "currencyCode": "SZL",
    "currencyName": "Swazi Lilangeni",
    "currencySymbol": "L",
    "currencyDecimals": 2,
    "callingCode": "+268",
    "secondaryCurrencies": [
      "ZAR"
    ]
  },
  {
    "name": "Ethiopia",
    "alpha2": "ET",
    "alpha3": "ETH",
    "flag": "🇪🇹",
    "currencyCode": "ETB",
    "currencyName": "Ethiopian Birr",
    "currencySymbol": "Br",
    "currencyDecimals": 2,
    "callingCode": "+251"
  },
  {
    "name": "Fiji",
    "alpha2": "FJ",
    "alpha3": "FJI",
    "flag": "🇫🇯",
    "currencyCode": "FJD",
    "currencyName": "Fijian Dollar",
    "currencySymbol": "FJ$",
    "currencyDecimals": 2,
    "callingCode": "+679"
  },
  {
    "name": "Finland",
    "alpha2": "FI",
    "alpha3": "FIN",
    "flag": "🇫🇮",
    "currencyCode": "EUR",
    "currencyName": "Euro",
    "currencySymbol": "€",
    "currencyDecimals": 2,
    "callingCode": "+358"
  },
  {
    "name": "France",
    "alpha2": "FR",
    "alpha3": "FRA",
    "flag": "🇫🇷",
    "currencyCode": "EUR",
    "currencyName": "Euro",
    "currencySymbol": "€",
    "currencyDecimals": 2,
    "callingCode": "+33"
  },
  {
    "name": "Gabon",
    "alpha2": "GA",
    "alpha3": "GAB",
    "flag": "🇬🇦",
    "currencyCode": "XAF",
    "currencyName": "Central African CFA Franc",
    "currencySymbol": "FCFA",
    "currencyDecimals": 0,
    "callingCode": "+241"
  },
  {
    "name": "Gambia",
    "alpha2": "GM",
    "alpha3": "GMB",
    "flag": "🇬🇲",
    "currencyCode": "GMD",
    "currencyName": "Gambian Dalasi",
    "currencySymbol": "D",
    "currencyDecimals": 2,
    "callingCode": "+220"
  },
  {
    "name": "Georgia",
    "alpha2": "GE",
    "alpha3": "GEO",
    "flag": "🇬🇪",
    "currencyCode": "GEL",
    "currencyName": "Georgian Lari",
    "currencySymbol": "₾",
    "currencyDecimals": 2,
    "callingCode": "+995"
  },
  {
    "name": "Germany",
    "alpha2": "DE",
    "alpha3": "DEU",
    "flag": "🇩🇪",
    "currencyCode": "EUR",
    "currencyName": "Euro",
    "currencySymbol": "€",
    "currencyDecimals": 2,
    "callingCode": "+49"
  },
  {
    "name": "Ghana",
    "alpha2": "GH",
    "alpha3": "GHA",
    "flag": "🇬🇭",
    "currencyCode": "GHS",
    "currencyName": "Ghanaian Cedi",
    "currencySymbol": "₵",
    "currencyDecimals": 2,
    "callingCode": "+233"
  },
  {
    "name": "Greece",
    "alpha2": "GR",
    "alpha3": "GRC",
    "flag": "🇬🇷",
    "currencyCode": "EUR",
    "currencyName": "Euro",
    "currencySymbol": "€",
    "currencyDecimals": 2,
    "callingCode": "+30"
  },
  {
    "name": "Grenada",
    "alpha2": "GD",
    "alpha3": "GRD",
    "flag": "🇬🇩",
    "currencyCode": "XCD",
    "currencyName": "East Caribbean Dollar",
    "currencySymbol": "EC$",
    "currencyDecimals": 2,
    "callingCode": "+1"
  },
  {
    "name": "Guatemala",
    "alpha2": "GT",
    "alpha3": "GTM",
    "flag": "🇬🇹",
    "currencyCode": "GTQ",
    "currencyName": "Guatemalan Quetzal",
    "currencySymbol": "Q",
    "currencyDecimals": 2,
    "callingCode": "+502"
  },
  {
    "name": "Guinea",
    "alpha2": "GN",
    "alpha3": "GIN",
    "flag": "🇬🇳",
    "currencyCode": "GNF",
    "currencyName": "Guinean Franc",
    "currencySymbol": "FG",
    "currencyDecimals": 0,
    "callingCode": "+224"
  },
  {
    "name": "Guinea-Bissau",
    "alpha2": "GW",
    "alpha3": "GNB",
    "flag": "🇬🇼",
    "currencyCode": "XOF",
    "currencyName": "West African CFA Franc",
    "currencySymbol": "CFA",
    "currencyDecimals": 0,
    "callingCode": "+245"
  },
  {
    "name": "Guyana",
    "alpha2": "GY",
    "alpha3": "GUY",
    "flag": "🇬🇾",
    "currencyCode": "GYD",
    "currencyName": "Guyanaese Dollar",
    "currencySymbol": "G$",
    "currencyDecimals": 2,
    "callingCode": "+592"
  },
  {
    "name": "Haiti",
    "alpha2": "HT",
    "alpha3": "HTI",
    "flag": "🇭🇹",
    "currencyCode": "HTG",
    "currencyName": "Haitian Gourde",
    "currencySymbol": "G",
    "currencyDecimals": 2,
    "callingCode": "+509"
  },
  {
    "name": "Holy See",
    "alpha2": "VA",
    "alpha3": "VAT",
    "flag": "🇻🇦",
    "currencyCode": "EUR",
    "currencyName": "Euro",
    "currencySymbol": "€",
    "currencyDecimals": 2,
    "callingCode": "+379"
  },
  {
    "name": "Honduras",
    "alpha2": "HN",
    "alpha3": "HND",
    "flag": "🇭🇳",
    "currencyCode": "HNL",
    "currencyName": "Honduran Lempira",
    "currencySymbol": "L",
    "currencyDecimals": 2,
    "callingCode": "+504"
  },
  {
    "name": "Hungary",
    "alpha2": "HU",
    "alpha3": "HUN",
    "flag": "🇭🇺",
    "currencyCode": "HUF",
    "currencyName": "Hungarian Forint",
    "currencySymbol": "Ft",
    "currencyDecimals": 2,
    "callingCode": "+36"
  },
  {
    "name": "Iceland",
    "alpha2": "IS",
    "alpha3": "ISL",
    "flag": "🇮🇸",
    "currencyCode": "ISK",
    "currencyName": "Icelandic Króna",
    "currencySymbol": "kr",
    "currencyDecimals": 0,
    "callingCode": "+354"
  },
  {
    "name": "India",
    "alpha2": "IN",
    "alpha3": "IND",
    "flag": "🇮🇳",
    "currencyCode": "INR",
    "currencyName": "Indian Rupee",
    "currencySymbol": "₹",
    "currencyDecimals": 2,
    "callingCode": "+91"
  },
  {
    "name": "Indonesia",
    "alpha2": "ID",
    "alpha3": "IDN",
    "flag": "🇮🇩",
    "currencyCode": "IDR",
    "currencyName": "Indonesian Rupiah",
    "currencySymbol": "Rp",
    "currencyDecimals": 2,
    "callingCode": "+62"
  },
  {
    "name": "Iran",
    "alpha2": "IR",
    "alpha3": "IRN",
    "flag": "🇮🇷",
    "currencyCode": "IRR",
    "currencyName": "Iranian Rial",
    "currencySymbol": "﷼",
    "currencyDecimals": 2,
    "callingCode": "+98"
  },
  {
    "name": "Iraq",
    "alpha2": "IQ",
    "alpha3": "IRQ",
    "flag": "🇮🇶",
    "currencyCode": "IQD",
    "currencyName": "Iraqi Dinar",
    "currencySymbol": "ع.د",
    "currencyDecimals": 3,
    "callingCode": "+964"
  },
  {
    "name": "Ireland",
    "alpha2": "IE",
    "alpha3": "IRL",
    "flag": "🇮🇪",
    "currencyCode": "EUR",
    "currencyName": "Euro",
    "currencySymbol": "€",
    "currencyDecimals": 2,
    "callingCode": "+353"
  },
  {
    "name": "Israel",
    "alpha2": "IL",
    "alpha3": "ISR",
    "flag": "🇮🇱",
    "currencyCode": "ILS",
    "currencyName": "Israeli New Shekel",
    "currencySymbol": "₪",
    "currencyDecimals": 2,
    "callingCode": "+972"
  },
  {
    "name": "Italy",
    "alpha2": "IT",
    "alpha3": "ITA",
    "flag": "🇮🇹",
    "currencyCode": "EUR",
    "currencyName": "Euro",
    "currencySymbol": "€",
    "currencyDecimals": 2,
    "callingCode": "+39"
  },
  {
    "name": "Jamaica",
    "alpha2": "JM",
    "alpha3": "JAM",
    "flag": "🇯🇲",
    "currencyCode": "JMD",
    "currencyName": "Jamaican Dollar",
    "currencySymbol": "J$",
    "currencyDecimals": 2,
    "callingCode": "+1"
  },
  {
    "name": "Japan",
    "alpha2": "JP",
    "alpha3": "JPN",
    "flag": "🇯🇵",
    "currencyCode": "JPY",
    "currencyName": "Japanese Yen",
    "currencySymbol": "¥",
    "currencyDecimals": 0,
    "callingCode": "+81"
  },
  {
    "name": "Jordan",
    "alpha2": "JO",
    "alpha3": "JOR",
    "flag": "🇯🇴",
    "currencyCode": "JOD",
    "currencyName": "Jordanian Dinar",
    "currencySymbol": "JD",
    "currencyDecimals": 3,
    "callingCode": "+962"
  },
  {
    "name": "Kazakhstan",
    "alpha2": "KZ",
    "alpha3": "KAZ",
    "flag": "🇰🇿",
    "currencyCode": "KZT",
    "currencyName": "Kazakhstani Tenge",
    "currencySymbol": "₸",
    "currencyDecimals": 2,
    "callingCode": "+7"
  },
  {
    "name": "Kenya",
    "alpha2": "KE",
    "alpha3": "KEN",
    "flag": "🇰🇪",
    "currencyCode": "KES",
    "currencyName": "Kenyan Shilling",
    "currencySymbol": "KSh",
    "currencyDecimals": 2,
    "callingCode": "+254"
  },
  {
    "name": "Kiribati",
    "alpha2": "KI",
    "alpha3": "KIR",
    "flag": "🇰🇮",
    "currencyCode": "AUD",
    "currencyName": "Australian Dollar",
    "currencySymbol": "A$",
    "currencyDecimals": 2,
    "callingCode": "+686"
  },
  {
    "name": "Kuwait",
    "alpha2": "KW",
    "alpha3": "KWT",
    "flag": "🇰🇼",
    "currencyCode": "KWD",
    "currencyName": "Kuwaiti Dinar",
    "currencySymbol": "د.ك",
    "currencyDecimals": 3,
    "callingCode": "+965"
  },
  {
    "name": "Kyrgyzstan",
    "alpha2": "KG",
    "alpha3": "KGZ",
    "flag": "🇰🇬",
    "currencyCode": "KGS",
    "currencyName": "Kyrgyz Som",
    "currencySymbol": "с",
    "currencyDecimals": 2,
    "callingCode": "+996"
  },
  {
    "name": "Lao People's Democratic Republic",
    "alpha2": "LA",
    "alpha3": "LAO",
    "flag": "🇱🇦",
    "currencyCode": "LAK",
    "currencyName": "Laotian Kip",
    "currencySymbol": "₭",
    "currencyDecimals": 2,
    "callingCode": "+856"
  },
  {
    "name": "Latvia",
    "alpha2": "LV",
    "alpha3": "LVA",
    "flag": "🇱🇻",
    "currencyCode": "EUR",
    "currencyName": "Euro",
    "currencySymbol": "€",
    "currencyDecimals": 2,
    "callingCode": "+371"
  },
  {
    "name": "Lebanon",
    "alpha2": "LB",
    "alpha3": "LBN",
    "flag": "🇱🇧",
    "currencyCode": "LBP",
    "currencyName": "Lebanese Pound",
    "currencySymbol": "ل.ل",
    "currencyDecimals": 2,
    "callingCode": "+961",
    "secondaryCurrencies": [
      "USD"
    ]
  },
  {
    "name": "Lesotho",
    "alpha2": "LS",
    "alpha3": "LSO",
    "flag": "🇱🇸",
    "currencyCode": "LSL",
    "currencyName": "Lesotho Loti",
    "currencySymbol": "L",
    "currencyDecimals": 2,
    "callingCode": "+266",
    "secondaryCurrencies": [
      "ZAR"
    ]
  },
  {
    "name": "Liberia",
    "alpha2": "LR",
    "alpha3": "LBR",
    "flag": "🇱🇷",
    "currencyCode": "LRD",
    "currencyName": "Liberian Dollar",
    "currencySymbol": "L$",
    "currencyDecimals": 2,
    "callingCode": "+231",
    "secondaryCurrencies": [
      "USD"
    ]
  },
  {
    "name": "Libya",
    "alpha2": "LY",
    "alpha3": "LBY",
    "flag": "🇱🇾",
    "currencyCode": "LYD",
    "currencyName": "Libyan Dinar",
    "currencySymbol": "ل.د",
    "currencyDecimals": 3,
    "callingCode": "+218"
  },
  {
    "name": "Liechtenstein",
    "alpha2": "LI",
    "alpha3": "LIE",
    "flag": "🇱🇮",
    "currencyCode": "CHF",
    "currencyName": "Swiss Franc",
    "currencySymbol": "CHF",
    "currencyDecimals": 2,
    "callingCode": "+423"
  },
  {
    "name": "Lithuania",
    "alpha2": "LT",
    "alpha3": "LTU",
    "flag": "🇱🇹",
    "currencyCode": "EUR",
    "currencyName": "Euro",
    "currencySymbol": "€",
    "currencyDecimals": 2,
    "callingCode": "+370"
  },
  {
    "name": "Luxembourg",
    "alpha2": "LU",
    "alpha3": "LUX",
    "flag": "🇱🇺",
    "currencyCode": "EUR",
    "currencyName": "Euro",
    "currencySymbol": "€",
    "currencyDecimals": 2,
    "callingCode": "+352"
  },
  {
    "name": "Madagascar",
    "alpha2": "MG",
    "alpha3": "MDG",
    "flag": "🇲🇬",
    "currencyCode": "MGA",
    "currencyName": "Malagasy Ariary",
    "currencySymbol": "Ar",
    "currencyDecimals": 2,
    "callingCode": "+261"
  },
  {
    "name": "Malawi",
    "alpha2": "MW",
    "alpha3": "MWI",
    "flag": "🇲🇼",
    "currencyCode": "MWK",
    "currencyName": "Malawian Kwacha",
    "currencySymbol": "MK",
    "currencyDecimals": 2,
    "callingCode": "+265"
  },
  {
    "name": "Malaysia",
    "alpha2": "MY",
    "alpha3": "MYS",
    "flag": "🇲🇾",
    "currencyCode": "MYR",
    "currencyName": "Malaysian Ringgit",
    "currencySymbol": "RM",
    "currencyDecimals": 2,
    "callingCode": "+60"
  },
  {
    "name": "Maldives",
    "alpha2": "MV",
    "alpha3": "MDV",
    "flag": "🇲🇻",
    "currencyCode": "MVR",
    "currencyName": "Maldivian Rufiyaa",
    "currencySymbol": "Rf",
    "currencyDecimals": 2,
    "callingCode": "+960"
  },
  {
    "name": "Mali",
    "alpha2": "ML",
    "alpha3": "MLI",
    "flag": "🇲🇱",
    "currencyCode": "XOF",
    "currencyName": "West African CFA Franc",
    "currencySymbol": "CFA",
    "currencyDecimals": 0,
    "callingCode": "+223"
  },
  {
    "name": "Malta",
    "alpha2": "MT",
    "alpha3": "MLT",
    "flag": "🇲🇹",
    "currencyCode": "EUR",
    "currencyName": "Euro",
    "currencySymbol": "€",
    "currencyDecimals": 2,
    "callingCode": "+356"
  },
  {
    "name": "Marshall Islands",
    "alpha2": "MH",
    "alpha3": "MHL",
    "flag": "🇲🇭",
    "currencyCode": "USD",
    "currencyName": "US Dollar",
    "currencySymbol": "$",
    "currencyDecimals": 2,
    "callingCode": "+692"
  },
  {
    "name": "Mauritania",
    "alpha2": "MR",
    "alpha3": "MRT",
    "flag": "🇲🇷",
    "currencyCode": "MRU",
    "currencyName": "Mauritanian Ouguiya",
    "currencySymbol": "UM",
    "currencyDecimals": 2,
    "callingCode": "+222"
  },
  {
    "name": "Mauritius",
    "alpha2": "MU",
    "alpha3": "MUS",
    "flag": "🇲🇺",
    "currencyCode": "MUR",
    "currencyName": "Mauritian Rupee",
    "currencySymbol": "₨",
    "currencyDecimals": 2,
    "callingCode": "+230"
  },
  {
    "name": "Mexico",
    "alpha2": "MX",
    "alpha3": "MEX",
    "flag": "🇲🇽",
    "currencyCode": "MXN",
    "currencyName": "Mexican Peso",
    "currencySymbol": "MX$",
    "currencyDecimals": 2,
    "callingCode": "+52"
  },
  {
    "name": "Micronesia",
    "alpha2": "FM",
    "alpha3": "FSM",
    "flag": "🇫🇲",
    "currencyCode": "USD",
    "currencyName": "US Dollar",
    "currencySymbol": "$",
    "currencyDecimals": 2,
    "callingCode": "+691"
  },
  {
    "name": "Moldova",
    "alpha2": "MD",
    "alpha3": "MDA",
    "flag": "🇲🇩",
    "currencyCode": "MDL",
    "currencyName": "Moldovan Leu",
    "currencySymbol": "L",
    "currencyDecimals": 2,
    "callingCode": "+373"
  },
  {
    "name": "Monaco",
    "alpha2": "MC",
    "alpha3": "MCO",
    "flag": "🇲🇨",
    "currencyCode": "EUR",
    "currencyName": "Euro",
    "currencySymbol": "€",
    "currencyDecimals": 2,
    "callingCode": "+377"
  },
  {
    "name": "Mongolia",
    "alpha2": "MN",
    "alpha3": "MNG",
    "flag": "🇲🇳",
    "currencyCode": "MNT",
    "currencyName": "Mongolian Tugrik",
    "currencySymbol": "₮",
    "currencyDecimals": 2,
    "callingCode": "+976"
  },
  {
    "name": "Montenegro",
    "alpha2": "ME",
    "alpha3": "MNE",
    "flag": "🇲🇪",
    "currencyCode": "EUR",
    "currencyName": "Euro",
    "currencySymbol": "€",
    "currencyDecimals": 2,
    "callingCode": "+382"
  },
  {
    "name": "Morocco",
    "alpha2": "MA",
    "alpha3": "MAR",
    "flag": "🇲🇦",
    "currencyCode": "MAD",
    "currencyName": "Moroccan Dirham",
    "currencySymbol": "د.م.",
    "currencyDecimals": 2,
    "callingCode": "+212"
  },
  {
    "name": "Mozambique",
    "alpha2": "MZ",
    "alpha3": "MOZ",
    "flag": "🇲🇿",
    "currencyCode": "MZN",
    "currencyName": "Mozambican Metical",
    "currencySymbol": "MT",
    "currencyDecimals": 2,
    "callingCode": "+258"
  },
  {
    "name": "Myanmar",
    "alpha2": "MM",
    "alpha3": "MMR",
    "flag": "🇲🇲",
    "currencyCode": "MMK",
    "currencyName": "Myanmar Kyat",
    "currencySymbol": "K",
    "currencyDecimals": 2,
    "callingCode": "+95"
  },
  {
    "name": "Namibia",
    "alpha2": "NA",
    "alpha3": "NAM",
    "flag": "🇳🇦",
    "currencyCode": "NAD",
    "currencyName": "Namibian Dollar",
    "currencySymbol": "N$",
    "currencyDecimals": 2,
    "callingCode": "+264",
    "secondaryCurrencies": [
      "ZAR"
    ]
  },
  {
    "name": "Nauru",
    "alpha2": "NR",
    "alpha3": "NRU",
    "flag": "🇳🇷",
    "currencyCode": "AUD",
    "currencyName": "Australian Dollar",
    "currencySymbol": "A$",
    "currencyDecimals": 2,
    "callingCode": "+674"
  },
  {
    "name": "Nepal",
    "alpha2": "NP",
    "alpha3": "NPL",
    "flag": "🇳🇵",
    "currencyCode": "NPR",
    "currencyName": "Nepalese Rupee",
    "currencySymbol": "₨",
    "currencyDecimals": 2,
    "callingCode": "+977",
    "secondaryCurrencies": [
      "INR"
    ]
  },
  {
    "name": "Netherlands",
    "alpha2": "NL",
    "alpha3": "NLD",
    "flag": "🇳🇱",
    "currencyCode": "EUR",
    "currencyName": "Euro",
    "currencySymbol": "€",
    "currencyDecimals": 2,
    "callingCode": "+31"
  },
  {
    "name": "New Zealand",
    "alpha2": "NZ",
    "alpha3": "NZD",
    "flag": "🇳🇿",
    "currencyCode": "NZD",
    "currencyName": "New Zealand Dollar",
    "currencySymbol": "NZ$",
    "currencyDecimals": 2,
    "callingCode": "+64"
  },
  {
    "name": "Nicaragua",
    "alpha2": "NI",
    "alpha3": "NIC",
    "flag": "🇳🇮",
    "currencyCode": "NIO",
    "currencyName": "Nicaraguan Córdoba",
    "currencySymbol": "C$",
    "currencyDecimals": 2,
    "callingCode": "+505"
  },
  {
    "name": "Niger",
    "alpha2": "NE",
    "alpha3": "NER",
    "flag": "🇳🇪",
    "currencyCode": "XOF",
    "currencyName": "West African CFA Franc",
    "currencySymbol": "CFA",
    "currencyDecimals": 0,
    "callingCode": "+227"
  },
  {
    "name": "Nigeria",
    "alpha2": "NG",
    "alpha3": "NGA",
    "flag": "🇳🇬",
    "currencyCode": "NGN",
    "currencyName": "Nigerian Naira",
    "currencySymbol": "₦",
    "currencyDecimals": 2,
    "callingCode": "+234"
  },
  {
    "name": "North Macedonia",
    "alpha2": "MK",
    "alpha3": "MKD",
    "flag": "🇲🇰",
    "currencyCode": "MKD",
    "currencyName": "Macedonian Denar",
    "currencySymbol": "ден",
    "currencyDecimals": 2,
    "callingCode": "+389"
  },
  {
    "name": "Norway",
    "alpha2": "NO",
    "alpha3": "NOR",
    "flag": "🇳🇴",
    "currencyCode": "NOK",
    "currencyName": "Norwegian Krone",
    "currencySymbol": "kr",
    "currencyDecimals": 2,
    "callingCode": "+47"
  },
  {
    "name": "Oman",
    "alpha2": "OM",
    "alpha3": "OMR",
    "flag": "🇴🇲",
    "currencyCode": "OMR",
    "currencyName": "Omani Rial",
    "currencySymbol": "﷼",
    "currencyDecimals": 3,
    "callingCode": "+968"
  },
  {
    "name": "Pakistan",
    "alpha2": "PK",
    "alpha3": "PAK",
    "flag": "🇵🇰",
    "currencyCode": "PKR",
    "currencyName": "Pakistani Rupee",
    "currencySymbol": "₨",
    "currencyDecimals": 2,
    "callingCode": "+92"
  },
  {
    "name": "Palau",
    "alpha2": "PW",
    "alpha3": "PLW",
    "flag": "🇵🇼",
    "currencyCode": "USD",
    "currencyName": "US Dollar",
    "currencySymbol": "$",
    "currencyDecimals": 2,
    "callingCode": "+680"
  },
  {
    "name": "Panama",
    "alpha2": "PA",
    "alpha3": "PAN",
    "flag": "🇵🇦",
    "currencyCode": "PAB",
    "currencyName": "Panamanian Balboa",
    "currencySymbol": "B/.",
    "currencyDecimals": 2,
    "callingCode": "+507",
    "secondaryCurrencies": [
      "USD"
    ]
  },
  {
    "name": "Papua New Guinea",
    "alpha2": "PG",
    "alpha3": "PNG",
    "flag": "🇵🇬",
    "currencyCode": "PGK",
    "currencyName": "Papua New Guinean Kina",
    "currencySymbol": "K",
    "currencyDecimals": 2,
    "callingCode": "+675"
  },
  {
    "name": "Paraguay",
    "alpha2": "PY",
    "alpha3": "PRY",
    "flag": "🇵🇾",
    "currencyCode": "PYG",
    "currencyName": "Paraguayan Guarani",
    "currencySymbol": "₲",
    "currencyDecimals": 0,
    "callingCode": "+595"
  },
  {
    "name": "Peru",
    "alpha2": "PE",
    "alpha3": "PER",
    "flag": "🇵🇪",
    "currencyCode": "PEN",
    "currencyName": "Peruvian Sol",
    "currencySymbol": "S/",
    "currencyDecimals": 2,
    "callingCode": "+51"
  },
  {
    "name": "Philippines",
    "alpha2": "PH",
    "alpha3": "PHL",
    "flag": "🇵🇭",
    "currencyCode": "PHP",
    "currencyName": "Philippine Peso",
    "currencySymbol": "₱",
    "currencyDecimals": 2,
    "callingCode": "+63"
  },
  {
    "name": "Poland",
    "alpha2": "PL",
    "alpha3": "POL",
    "flag": "🇵🇱",
    "currencyCode": "PLN",
    "currencyName": "Polish Zloty",
    "currencySymbol": "zł",
    "currencyDecimals": 2,
    "callingCode": "+48"
  },
  {
    "name": "Portugal",
    "alpha2": "PT",
    "alpha3": "PRT",
    "flag": "🇵🇹",
    "currencyCode": "EUR",
    "currencyName": "Euro",
    "currencySymbol": "€",
    "currencyDecimals": 2,
    "callingCode": "+351"
  },
  {
    "name": "Qatar",
    "alpha2": "QA",
    "alpha3": "QAT",
    "flag": "🇶🇦",
    "currencyCode": "QAR",
    "currencyName": "Qatari Riyal",
    "currencySymbol": "﷼",
    "currencyDecimals": 2,
    "callingCode": "+974"
  },
  {
    "name": "Republic of Korea",
    "alpha2": "KR",
    "alpha3": "KOR",
    "flag": "🇰🇷",
    "currencyCode": "KRW",
    "currencyName": "South Korean Won",
    "currencySymbol": "₩",
    "currencyDecimals": 0,
    "callingCode": "+82"
  },
  {
    "name": "Romania",
    "alpha2": "RO",
    "alpha3": "ROU",
    "flag": "🇷🇴",
    "currencyCode": "RON",
    "currencyName": "Romanian Leu",
    "currencySymbol": "lei",
    "currencyDecimals": 2,
    "callingCode": "+40"
  },
  {
    "name": "Russian Federation",
    "alpha2": "RU",
    "alpha3": "RUS",
    "flag": "🇷🇺",
    "currencyCode": "RUB",
    "currencyName": "Russian Ruble",
    "currencySymbol": "₽",
    "currencyDecimals": 2,
    "callingCode": "+7"
  },
  {
    "name": "Rwanda",
    "alpha2": "RW",
    "alpha3": "RWA",
    "flag": "🇷🇼",
    "currencyCode": "RWF",
    "currencyName": "Rwandan Franc",
    "currencySymbol": "FRw",
    "currencyDecimals": 0,
    "callingCode": "+250"
  },
  {
    "name": "Saint Kitts and Nevis",
    "alpha2": "KN",
    "alpha3": "KNA",
    "flag": "🇰🇳",
    "currencyCode": "XCD",
    "currencyName": "East Caribbean Dollar",
    "currencySymbol": "EC$",
    "currencyDecimals": 2,
    "callingCode": "+1"
  },
  {
    "name": "Saint Lucia",
    "alpha2": "LC",
    "alpha3": "LCA",
    "flag": "🇱🇨",
    "currencyCode": "XCD",
    "currencyName": "East Caribbean Dollar",
    "currencySymbol": "EC$",
    "currencyDecimals": 2,
    "callingCode": "+1"
  },
  {
    "name": "Saint Vincent and the Grenadines",
    "alpha2": "VC",
    "alpha3": "VCT",
    "flag": "🇻🇨",
    "currencyCode": "XCD",
    "currencyName": "East Caribbean Dollar",
    "currencySymbol": "EC$",
    "currencyDecimals": 2,
    "callingCode": "+1"
  },
  {
    "name": "Samoa",
    "alpha2": "WS",
    "alpha3": "WSM",
    "flag": "🇼🇸",
    "currencyCode": "WST",
    "currencyName": "Samoan Tala",
    "currencySymbol": "WS$",
    "currencyDecimals": 2,
    "callingCode": "+685"
  },
  {
    "name": "San Marino",
    "alpha2": "SM",
    "alpha3": "SMR",
    "flag": "🇸🇲",
    "currencyCode": "EUR",
    "currencyName": "Euro",
    "currencySymbol": "€",
    "currencyDecimals": 2,
    "callingCode": "+378"
  },
  {
    "name": "Sao Tome and Principe",
    "alpha2": "ST",
    "alpha3": "STP",
    "flag": "🇸🇹",
    "currencyCode": "STN",
    "currencyName": "São Tomé & Príncipe Dobra",
    "currencySymbol": "Db",
    "currencyDecimals": 2,
    "callingCode": "+239"
  },
  {
    "name": "Saudi Arabia",
    "alpha2": "SA",
    "alpha3": "SAU",
    "flag": "🇸🇦",
    "currencyCode": "SAR",
    "currencyName": "Saudi Riyal",
    "currencySymbol": "﷼",
    "currencyDecimals": 2,
    "callingCode": "+966"
  },
  {
    "name": "Senegal",
    "alpha2": "SN",
    "alpha3": "SEN",
    "flag": "🇸🇳",
    "currencyCode": "XOF",
    "currencyName": "West African CFA Franc",
    "currencySymbol": "CFA",
    "currencyDecimals": 0,
    "callingCode": "+221"
  },
  {
    "name": "Serbia",
    "alpha2": "RS",
    "alpha3": "SRB",
    "flag": "🇷🇸",
    "currencyCode": "RSD",
    "currencyName": "Serbian Dinar",
    "currencySymbol": "дин",
    "currencyDecimals": 2,
    "callingCode": "+381"
  },
  {
    "name": "Seychelles",
    "alpha2": "SC",
    "alpha3": "SYC",
    "flag": "🇸🇨",
    "currencyCode": "SCR",
    "currencyName": "Seychellois Rupee",
    "currencySymbol": "₨",
    "currencyDecimals": 2,
    "callingCode": "+248"
  },
  {
    "name": "Sierra Leone",
    "alpha2": "SL",
    "alpha3": "SLE",
    "flag": "🇸🇱",
    "currencyCode": "SLE",
    "currencyName": "Sierra Leonean Leone",
    "currencySymbol": "Le",
    "currencyDecimals": 2,
    "callingCode": "+232"
  },
  {
    "name": "Singapore",
    "alpha2": "SG",
    "alpha3": "SGP",
    "flag": "🇸🇬",
    "currencyCode": "SGD",
    "currencyName": "Singapore Dollar",
    "currencySymbol": "S$",
    "currencyDecimals": 2,
    "callingCode": "+65"
  },
  {
    "name": "Slovakia",
    "alpha2": "SK",
    "alpha3": "SVK",
    "flag": "🇸🇰",
    "currencyCode": "EUR",
    "currencyName": "Euro",
    "currencySymbol": "€",
    "currencyDecimals": 2,
    "callingCode": "+421"
  },
  {
    "name": "Slovenia",
    "alpha2": "SI",
    "alpha3": "SVN",
    "flag": "🇸🇮",
    "currencyCode": "EUR",
    "currencyName": "Euro",
    "currencySymbol": "€",
    "currencyDecimals": 2,
    "callingCode": "+386"
  },
  {
    "name": "Solomon Islands",
    "alpha2": "SB",
    "alpha3": "SLB",
    "flag": "🇸🇧",
    "currencyCode": "SBD",
    "currencyName": "Solomon Islands Dollar",
    "currencySymbol": "SI$",
    "currencyDecimals": 2,
    "callingCode": "+677"
  },
  {
    "name": "Somalia",
    "alpha2": "SO",
    "alpha3": "SOM",
    "flag": "🇸🇴",
    "currencyCode": "SOS",
    "currencyName": "Somali Shilling",
    "currencySymbol": "S",
    "currencyDecimals": 2,
    "callingCode": "+252"
  },
  {
    "name": "South Africa",
    "alpha2": "ZA",
    "alpha3": "ZAF",
    "flag": "🇿🇦",
    "currencyCode": "ZAR",
    "currencyName": "South African Rand",
    "currencySymbol": "R",
    "currencyDecimals": 2,
    "callingCode": "+27"
  },
  {
    "name": "South Sudan",
    "alpha2": "SS",
    "alpha3": "SSD",
    "flag": "🇸🇸",
    "currencyCode": "SSP",
    "currencyName": "South Sudanese Pound",
    "currencySymbol": "£",
    "currencyDecimals": 2,
    "callingCode": "+211"
  },
  {
    "name": "Spain",
    "alpha2": "ES",
    "alpha3": "ESP",
    "flag": "🇪🇸",
    "currencyCode": "EUR",
    "currencyName": "Euro",
    "currencySymbol": "€",
    "currencyDecimals": 2,
    "callingCode": "+34"
  },
  {
    "name": "Sri Lanka",
    "alpha2": "LK",
    "alpha3": "LKA",
    "flag": "🇱🇰",
    "currencyCode": "LKR",
    "currencyName": "Sri Lankan Rupee",
    "currencySymbol": "Rs",
    "currencyDecimals": 2,
    "callingCode": "+94"
  },
  {
    "name": "State of Palestine",
    "alpha2": "PS",
    "alpha3": "PSE",
    "flag": "🇵🇸",
    "currencyCode": "ILS",
    "currencyName": "Israeli New Shekel",
    "currencySymbol": "₪",
    "currencyDecimals": 2,
    "callingCode": "+970",
    "secondaryCurrencies": [
      "JOD"
    ]
  },
  {
    "name": "Sudan",
    "alpha2": "SD",
    "alpha3": "SDN",
    "flag": "🇸🇩",
    "currencyCode": "SDG",
    "currencyName": "Sudanese Pound",
    "currencySymbol": "ج.س.",
    "currencyDecimals": 2,
    "callingCode": "+249"
  },
  {
    "name": "Suriname",
    "alpha2": "SR",
    "alpha3": "SUR",
    "flag": "🇸🇷",
    "currencyCode": "SRD",
    "currencyName": "Surinamese Dollar",
    "currencySymbol": "Sr$",
    "currencyDecimals": 2,
    "callingCode": "+597"
  },
  {
    "name": "Sweden",
    "alpha2": "SE",
    "alpha3": "SWE",
    "flag": "🇸🇪",
    "currencyCode": "SEK",
    "currencyName": "Swedish Krona",
    "currencySymbol": "kr",
    "currencyDecimals": 2,
    "callingCode": "+46"
  },
  {
    "name": "Switzerland",
    "alpha2": "CH",
    "alpha3": "CHE",
    "flag": "🇨🇭",
    "currencyCode": "CHF",
    "currencyName": "Swiss Franc",
    "currencySymbol": "CHF",
    "currencyDecimals": 2,
    "callingCode": "+41"
  },
  {
    "name": "Syrian Arab Republic",
    "alpha2": "SY",
    "alpha3": "SYR",
    "flag": "🇸🇾",
    "currencyCode": "SYP",
    "currencyName": "Syrian Pound",
    "currencySymbol": "£",
    "currencyDecimals": 2,
    "callingCode": "+963"
  },
  {
    "name": "Tajikistan",
    "alpha2": "TJ",
    "alpha3": "TJK",
    "flag": "🇹🇯",
    "currencyCode": "TJS",
    "currencyName": "Tajikistani Somoni",
    "currencySymbol": "ЅМ",
    "currencyDecimals": 2,
    "callingCode": "+992"
  },
  {
    "name": "Tanzania",
    "alpha2": "TZ",
    "alpha3": "TZA",
    "flag": "🇹🇿",
    "currencyCode": "TZS",
    "currencyName": "Tanzanian Shilling",
    "currencySymbol": "TSh",
    "currencyDecimals": 2,
    "callingCode": "+255"
  },
  {
    "name": "Thailand",
    "alpha2": "TH",
    "alpha3": "THA",
    "flag": "🇹🇭",
    "currencyCode": "THB",
    "currencyName": "Thai Baht",
    "currencySymbol": "฿",
    "currencyDecimals": 2,
    "callingCode": "+66"
  },
  {
    "name": "Timor-Leste",
    "alpha2": "TL",
    "alpha3": "TLS",
    "flag": "🇹🇱",
    "currencyCode": "USD",
    "currencyName": "US Dollar",
    "currencySymbol": "$",
    "currencyDecimals": 2,
    "callingCode": "+670"
  },
  {
    "name": "Togo",
    "alpha2": "TG",
    "alpha3": "TGO",
    "flag": "🇹🇬",
    "currencyCode": "XOF",
    "currencyName": "West African CFA Franc",
    "currencySymbol": "CFA",
    "currencyDecimals": 0,
    "callingCode": "+228"
  },
  {
    "name": "Tonga",
    "alpha2": "TO",
    "alpha3": "TON",
    "flag": "🇹🇴",
    "currencyCode": "TOP",
    "currencyName": "Tongan Paʻanga",
    "currencySymbol": "T$",
    "currencyDecimals": 2,
    "callingCode": "+676"
  },
  {
    "name": "Trinidad and Tobago",
    "alpha2": "TT",
    "alpha3": "TTO",
    "flag": "🇹🇹",
    "currencyCode": "TTD",
    "currencyName": "Trinidad & Tobago Dollar",
    "currencySymbol": "TT$",
    "currencyDecimals": 2,
    "callingCode": "+1"
  },
  {
    "name": "Tunisia",
    "alpha2": "TN",
    "alpha3": "TUN",
    "flag": "🇹🇳",
    "currencyCode": "TND",
    "currencyName": "Tunisian Dinar",
    "currencySymbol": "د.ت",
    "currencyDecimals": 3,
    "callingCode": "+216"
  },
  {
    "name": "Türkiye",
    "alpha2": "TR",
    "alpha3": "TUR",
    "flag": "🇹🇷",
    "currencyCode": "TRY",
    "currencyName": "Turkish Lira",
    "currencySymbol": "₺",
    "currencyDecimals": 2,
    "callingCode": "+90"
  },
  {
    "name": "Turkmenistan",
    "alpha2": "TM",
    "alpha3": "TKM",
    "flag": "🇹🇲",
    "currencyCode": "TMT",
    "currencyName": "Turkmenistani Manat",
    "currencySymbol": "m",
    "currencyDecimals": 2,
    "callingCode": "+993"
  },
  {
    "name": "Tuvalu",
    "alpha2": "TV",
    "alpha3": "TUV",
    "flag": "🇹🇻",
    "currencyCode": "AUD",
    "currencyName": "Australian Dollar",
    "currencySymbol": "A$",
    "currencyDecimals": 2,
    "callingCode": "+688"
  },
  {
    "name": "Uganda",
    "alpha2": "UG",
    "alpha3": "UGA",
    "flag": "🇺🇬",
    "currencyCode": "UGX",
    "currencyName": "Ugandan Shilling",
    "currencySymbol": "USh",
    "currencyDecimals": 0,
    "callingCode": "+256"
  },
  {
    "name": "Ukraine",
    "alpha2": "UA",
    "alpha3": "UKR",
    "flag": "🇺🇦",
    "currencyCode": "UAH",
    "currencyName": "Ukrainian Hryvnia",
    "currencySymbol": "₴",
    "currencyDecimals": 2,
    "callingCode": "+380"
  },
  {
    "name": "United Arab Emirates",
    "alpha2": "AE",
    "alpha3": "ARE",
    "flag": "🇦🇪",
    "currencyCode": "AED",
    "currencyName": "United Arab Emirates Dirham",
    "currencySymbol": "د.إ",
    "currencyDecimals": 2,
    "callingCode": "+971"
  },
  {
    "name": "United Kingdom",
    "alpha2": "GB",
    "alpha3": "GBR",
    "flag": "🇬🇧",
    "currencyCode": "GBP",
    "currencyName": "British Pound",
    "currencySymbol": "£",
    "currencyDecimals": 2,
    "callingCode": "+44"
  },
  {
    "name": "United States",
    "alpha2": "US",
    "alpha3": "USA",
    "flag": "🇺🇸",
    "currencyCode": "USD",
    "currencyName": "US Dollar",
    "currencySymbol": "$",
    "currencyDecimals": 2,
    "callingCode": "+1"
  },
  {
    "name": "Uruguay",
    "alpha2": "UY",
    "alpha3": "URY",
    "flag": "🇺🇾",
    "currencyCode": "UYU",
    "currencyName": "Uruguayan Peso",
    "currencySymbol": "$U",
    "currencyDecimals": 2,
    "callingCode": "+598"
  },
  {
    "name": "Uzbekistan",
    "alpha2": "UZ",
    "alpha3": "UZB",
    "flag": "🇺🇿",
    "currencyCode": "UZS",
    "currencyName": "Uzbekistani Som",
    "currencySymbol": "so'm",
    "currencyDecimals": 2,
    "callingCode": "+998"
  },
  {
    "name": "Vanuatu",
    "alpha2": "VU",
    "alpha3": "VUT",
    "flag": "🇻🇺",
    "currencyCode": "VUV",
    "currencyName": "Vanuatu Vatu",
    "currencySymbol": "VT",
    "currencyDecimals": 0,
    "callingCode": "+678"
  },
  {
    "name": "Venezuela",
    "alpha2": "VE",
    "alpha3": "VEN",
    "flag": "🇻🇪",
    "currencyCode": "VES",
    "currencyName": "Venezuelan Bolívar",
    "currencySymbol": "Bs.S",
    "currencyDecimals": 2,
    "callingCode": "+58",
    "secondaryCurrencies": [
      "USD"
    ]
  },
  {
    "name": "Viet Nam",
    "alpha2": "VN",
    "alpha3": "VNM",
    "flag": "🇻🇳",
    "currencyCode": "VND",
    "currencyName": "Vietnamese Dong",
    "currencySymbol": "₫",
    "currencyDecimals": 0,
    "callingCode": "+84"
  },
  {
    "name": "Yemen",
    "alpha2": "YE",
    "alpha3": "YEM",
    "flag": "🇾🇪",
    "currencyCode": "YER",
    "currencyName": "Yemeni Rial",
    "currencySymbol": "﷼",
    "currencyDecimals": 2,
    "callingCode": "+967"
  },
  {
    "name": "Zambia",
    "alpha2": "ZM",
    "alpha3": "ZMB",
    "flag": "🇿🇲",
    "currencyCode": "ZMW",
    "currencyName": "Zambian Kwacha",
    "currencySymbol": "ZK",
    "currencyDecimals": 2,
    "callingCode": "+260"
  },
  {
    "name": "Zimbabwe",
    "alpha2": "ZW",
    "alpha3": "ZWE",
    "flag": "🇿🇼",
    "currencyCode": "ZWG",
    "currencyName": "Zimbabwe Gold",
    "currencySymbol": "ZiG",
    "currencyDecimals": 2,
    "callingCode": "+263",
    "secondaryCurrencies": [
      "USD"
    ]
  }
];

export const SOVEREIGN_CURRENCIES: SovereignCurrencyRecord[] = [
  {
    "code": "AED",
    "name": "United Arab Emirates Dirham",
    "symbol": "د.إ",
    "decimals": 2
  },
  {
    "code": "AFN",
    "name": "Afghan Afghani",
    "symbol": "؋",
    "decimals": 2
  },
  {
    "code": "ALL",
    "name": "Albanian Lek",
    "symbol": "L",
    "decimals": 2
  },
  {
    "code": "AMD",
    "name": "Armenian Dram",
    "symbol": "֏",
    "decimals": 2
  },
  {
    "code": "AOA",
    "name": "Angolan Kwanza",
    "symbol": "Kz",
    "decimals": 2
  },
  {
    "code": "ARS",
    "name": "Argentine Peso",
    "symbol": "$",
    "decimals": 2
  },
  {
    "code": "AUD",
    "name": "Australian Dollar",
    "symbol": "A$",
    "decimals": 2
  },
  {
    "code": "AZN",
    "name": "Azerbaijani Manat",
    "symbol": "₼",
    "decimals": 2
  },
  {
    "code": "BAM",
    "name": "Bosnia-Herzegovina Convertible Mark",
    "symbol": "KM",
    "decimals": 2
  },
  {
    "code": "BBD",
    "name": "Barbadian Dollar",
    "symbol": "Bds$",
    "decimals": 2
  },
  {
    "code": "BDT",
    "name": "Bangladeshi Taka",
    "symbol": "৳",
    "decimals": 2
  },
  {
    "code": "BGN",
    "name": "Bulgarian Lev",
    "symbol": "лв",
    "decimals": 2
  },
  {
    "code": "BHD",
    "name": "Bahraini Dinar",
    "symbol": ".د.ب",
    "decimals": 3
  },
  {
    "code": "BIF",
    "name": "Burundian Franc",
    "symbol": "FBu",
    "decimals": 0
  },
  {
    "code": "BND",
    "name": "Brunei Dollar",
    "symbol": "B$",
    "decimals": 2
  },
  {
    "code": "BOB",
    "name": "Bolivian Boliviano",
    "symbol": "Bs.",
    "decimals": 2
  },
  {
    "code": "BRL",
    "name": "Brazilian Real",
    "symbol": "R$",
    "decimals": 2
  },
  {
    "code": "BSD",
    "name": "Bahamian Dollar",
    "symbol": "B$",
    "decimals": 2
  },
  {
    "code": "BTN",
    "name": "Bhutanese Ngultrum",
    "symbol": "Nu.",
    "decimals": 2
  },
  {
    "code": "BWP",
    "name": "Botswanan Pula",
    "symbol": "P",
    "decimals": 2
  },
  {
    "code": "BYN",
    "name": "Belarusian Ruble",
    "symbol": "Br",
    "decimals": 2
  },
  {
    "code": "BZD",
    "name": "Belize Dollar",
    "symbol": "BZ$",
    "decimals": 2
  },
  {
    "code": "CAD",
    "name": "Canadian Dollar",
    "symbol": "C$",
    "decimals": 2
  },
  {
    "code": "CDF",
    "name": "Congolese Franc",
    "symbol": "FC",
    "decimals": 2
  },
  {
    "code": "CHF",
    "name": "Swiss Franc",
    "symbol": "CHF",
    "decimals": 2
  },
  {
    "code": "CLP",
    "name": "Chilean Peso",
    "symbol": "$",
    "decimals": 0
  },
  {
    "code": "CNY",
    "name": "Chinese Yuan",
    "symbol": "¥",
    "decimals": 2
  },
  {
    "code": "COP",
    "name": "Colombian Peso",
    "symbol": "$",
    "decimals": 2
  },
  {
    "code": "CRC",
    "name": "Costa Rican Colón",
    "symbol": "₡",
    "decimals": 2
  },
  {
    "code": "CUP",
    "name": "Cuban Peso",
    "symbol": "$",
    "decimals": 2
  },
  {
    "code": "CVE",
    "name": "Cape Verdean Escudo",
    "symbol": "$",
    "decimals": 2
  },
  {
    "code": "CZK",
    "name": "Czech Koruna",
    "symbol": "Kč",
    "decimals": 2
  },
  {
    "code": "DJF",
    "name": "Djiboutian Franc",
    "symbol": "Fdj",
    "decimals": 0
  },
  {
    "code": "DKK",
    "name": "Danish Krone",
    "symbol": "kr",
    "decimals": 2
  },
  {
    "code": "DOP",
    "name": "Dominican Peso",
    "symbol": "RD$",
    "decimals": 2
  },
  {
    "code": "DZD",
    "name": "Algerian Dinar",
    "symbol": "دج",
    "decimals": 2
  },
  {
    "code": "EGP",
    "name": "Egyptian Pound",
    "symbol": "£",
    "decimals": 2
  },
  {
    "code": "ERN",
    "name": "Eritrean Nakfa",
    "symbol": "Nfk",
    "decimals": 2
  },
  {
    "code": "ETB",
    "name": "Ethiopian Birr",
    "symbol": "Br",
    "decimals": 2
  },
  {
    "code": "EUR",
    "name": "Euro",
    "symbol": "€",
    "decimals": 2
  },
  {
    "code": "FJD",
    "name": "Fijian Dollar",
    "symbol": "FJ$",
    "decimals": 2
  },
  {
    "code": "GBP",
    "name": "British Pound",
    "symbol": "£",
    "decimals": 2
  },
  {
    "code": "GEL",
    "name": "Georgian Lari",
    "symbol": "₾",
    "decimals": 2
  },
  {
    "code": "GHS",
    "name": "Ghanaian Cedi",
    "symbol": "₵",
    "decimals": 2
  },
  {
    "code": "GMD",
    "name": "Gambian Dalasi",
    "symbol": "D",
    "decimals": 2
  },
  {
    "code": "GNF",
    "name": "Guinean Franc",
    "symbol": "FG",
    "decimals": 0
  },
  {
    "code": "GTQ",
    "name": "Guatemalan Quetzal",
    "symbol": "Q",
    "decimals": 2
  },
  {
    "code": "GYD",
    "name": "Guyanaese Dollar",
    "symbol": "G$",
    "decimals": 2
  },
  {
    "code": "HNL",
    "name": "Honduran Lempira",
    "symbol": "L",
    "decimals": 2
  },
  {
    "code": "HTG",
    "name": "Haitian Gourde",
    "symbol": "G",
    "decimals": 2
  },
  {
    "code": "HUF",
    "name": "Hungarian Forint",
    "symbol": "Ft",
    "decimals": 2
  },
  {
    "code": "IDR",
    "name": "Indonesian Rupiah",
    "symbol": "Rp",
    "decimals": 2
  },
  {
    "code": "ILS",
    "name": "Israeli New Shekel",
    "symbol": "₪",
    "decimals": 2
  },
  {
    "code": "INR",
    "name": "Indian Rupee",
    "symbol": "₹",
    "decimals": 2
  },
  {
    "code": "IQD",
    "name": "Iraqi Dinar",
    "symbol": "ع.د",
    "decimals": 3
  },
  {
    "code": "IRR",
    "name": "Iranian Rial",
    "symbol": "﷼",
    "decimals": 2
  },
  {
    "code": "ISK",
    "name": "Icelandic Króna",
    "symbol": "kr",
    "decimals": 0
  },
  {
    "code": "JMD",
    "name": "Jamaican Dollar",
    "symbol": "J$",
    "decimals": 2
  },
  {
    "code": "JOD",
    "name": "Jordanian Dinar",
    "symbol": "JD",
    "decimals": 3
  },
  {
    "code": "JPY",
    "name": "Japanese Yen",
    "symbol": "¥",
    "decimals": 0
  },
  {
    "code": "KES",
    "name": "Kenyan Shilling",
    "symbol": "KSh",
    "decimals": 2
  },
  {
    "code": "KGS",
    "name": "Kyrgyz Som",
    "symbol": "с",
    "decimals": 2
  },
  {
    "code": "KHR",
    "name": "Cambodian Riel",
    "symbol": "៛",
    "decimals": 2
  },
  {
    "code": "KMF",
    "name": "Comorian Franc",
    "symbol": "CF",
    "decimals": 0
  },
  {
    "code": "KPW",
    "name": "North Korean Won",
    "symbol": "₩",
    "decimals": 2
  },
  {
    "code": "KRW",
    "name": "South Korean Won",
    "symbol": "₩",
    "decimals": 0
  },
  {
    "code": "KWD",
    "name": "Kuwaiti Dinar",
    "symbol": "د.ك",
    "decimals": 3
  },
  {
    "code": "KZT",
    "name": "Kazakhstani Tenge",
    "symbol": "₸",
    "decimals": 2
  },
  {
    "code": "LAK",
    "name": "Laotian Kip",
    "symbol": "₭",
    "decimals": 2
  },
  {
    "code": "LBP",
    "name": "Lebanese Pound",
    "symbol": "ل.ل",
    "decimals": 2
  },
  {
    "code": "LKR",
    "name": "Sri Lankan Rupee",
    "symbol": "Rs",
    "decimals": 2
  },
  {
    "code": "LRD",
    "name": "Liberian Dollar",
    "symbol": "L$",
    "decimals": 2
  },
  {
    "code": "LSL",
    "name": "Lesotho Loti",
    "symbol": "L",
    "decimals": 2
  },
  {
    "code": "LYD",
    "name": "Libyan Dinar",
    "symbol": "ل.د",
    "decimals": 3
  },
  {
    "code": "MAD",
    "name": "Moroccan Dirham",
    "symbol": "د.م.",
    "decimals": 2
  },
  {
    "code": "MDL",
    "name": "Moldovan Leu",
    "symbol": "L",
    "decimals": 2
  },
  {
    "code": "MGA",
    "name": "Malagasy Ariary",
    "symbol": "Ar",
    "decimals": 2
  },
  {
    "code": "MKD",
    "name": "Macedonian Denar",
    "symbol": "ден",
    "decimals": 2
  },
  {
    "code": "MMK",
    "name": "Myanmar Kyat",
    "symbol": "K",
    "decimals": 2
  },
  {
    "code": "MNT",
    "name": "Mongolian Tugrik",
    "symbol": "₮",
    "decimals": 2
  },
  {
    "code": "MRU",
    "name": "Mauritanian Ouguiya",
    "symbol": "UM",
    "decimals": 2
  },
  {
    "code": "MUR",
    "name": "Mauritian Rupee",
    "symbol": "₨",
    "decimals": 2
  },
  {
    "code": "MVR",
    "name": "Maldivian Rufiyaa",
    "symbol": "Rf",
    "decimals": 2
  },
  {
    "code": "MWK",
    "name": "Malawian Kwacha",
    "symbol": "MK",
    "decimals": 2
  },
  {
    "code": "MXN",
    "name": "Mexican Peso",
    "symbol": "MX$",
    "decimals": 2
  },
  {
    "code": "MYR",
    "name": "Malaysian Ringgit",
    "symbol": "RM",
    "decimals": 2
  },
  {
    "code": "MZN",
    "name": "Mozambican Metical",
    "symbol": "MT",
    "decimals": 2
  },
  {
    "code": "NAD",
    "name": "Namibian Dollar",
    "symbol": "N$",
    "decimals": 2
  },
  {
    "code": "NGN",
    "name": "Nigerian Naira",
    "symbol": "₦",
    "decimals": 2
  },
  {
    "code": "NIO",
    "name": "Nicaraguan Córdoba",
    "symbol": "C$",
    "decimals": 2
  },
  {
    "code": "NOK",
    "name": "Norwegian Krone",
    "symbol": "kr",
    "decimals": 2
  },
  {
    "code": "NPR",
    "name": "Nepalese Rupee",
    "symbol": "₨",
    "decimals": 2
  },
  {
    "code": "NZD",
    "name": "New Zealand Dollar",
    "symbol": "NZ$",
    "decimals": 2
  },
  {
    "code": "OMR",
    "name": "Omani Rial",
    "symbol": "﷼",
    "decimals": 3
  },
  {
    "code": "PAB",
    "name": "Panamanian Balboa",
    "symbol": "B/.",
    "decimals": 2
  },
  {
    "code": "PEN",
    "name": "Peruvian Sol",
    "symbol": "S/",
    "decimals": 2
  },
  {
    "code": "PGK",
    "name": "Papua New Guinean Kina",
    "symbol": "K",
    "decimals": 2
  },
  {
    "code": "PHP",
    "name": "Philippine Peso",
    "symbol": "₱",
    "decimals": 2
  },
  {
    "code": "PKR",
    "name": "Pakistani Rupee",
    "symbol": "₨",
    "decimals": 2
  },
  {
    "code": "PLN",
    "name": "Polish Zloty",
    "symbol": "zł",
    "decimals": 2
  },
  {
    "code": "PYG",
    "name": "Paraguayan Guarani",
    "symbol": "₲",
    "decimals": 0
  },
  {
    "code": "QAR",
    "name": "Qatari Riyal",
    "symbol": "﷼",
    "decimals": 2
  },
  {
    "code": "RON",
    "name": "Romanian Leu",
    "symbol": "lei",
    "decimals": 2
  },
  {
    "code": "RSD",
    "name": "Serbian Dinar",
    "symbol": "дин",
    "decimals": 2
  },
  {
    "code": "RUB",
    "name": "Russian Ruble",
    "symbol": "₽",
    "decimals": 2
  },
  {
    "code": "RWF",
    "name": "Rwandan Franc",
    "symbol": "FRw",
    "decimals": 0
  },
  {
    "code": "SAR",
    "name": "Saudi Riyal",
    "symbol": "﷼",
    "decimals": 2
  },
  {
    "code": "SBD",
    "name": "Solomon Islands Dollar",
    "symbol": "SI$",
    "decimals": 2
  },
  {
    "code": "SCR",
    "name": "Seychellois Rupee",
    "symbol": "₨",
    "decimals": 2
  },
  {
    "code": "SDG",
    "name": "Sudanese Pound",
    "symbol": "ج.س.",
    "decimals": 2
  },
  {
    "code": "SEK",
    "name": "Swedish Krona",
    "symbol": "kr",
    "decimals": 2
  },
  {
    "code": "SGD",
    "name": "Singapore Dollar",
    "symbol": "S$",
    "decimals": 2
  },
  {
    "code": "SLE",
    "name": "Sierra Leonean Leone",
    "symbol": "Le",
    "decimals": 2
  },
  {
    "code": "SOS",
    "name": "Somali Shilling",
    "symbol": "S",
    "decimals": 2
  },
  {
    "code": "SRD",
    "name": "Surinamese Dollar",
    "symbol": "Sr$",
    "decimals": 2
  },
  {
    "code": "SSP",
    "name": "South Sudanese Pound",
    "symbol": "£",
    "decimals": 2
  },
  {
    "code": "STN",
    "name": "São Tomé & Príncipe Dobra",
    "symbol": "Db",
    "decimals": 2
  },
  {
    "code": "SYP",
    "name": "Syrian Pound",
    "symbol": "£",
    "decimals": 2
  },
  {
    "code": "SZL",
    "name": "Swazi Lilangeni",
    "symbol": "L",
    "decimals": 2
  },
  {
    "code": "THB",
    "name": "Thai Baht",
    "symbol": "฿",
    "decimals": 2
  },
  {
    "code": "TJS",
    "name": "Tajikistani Somoni",
    "symbol": "ЅМ",
    "decimals": 2
  },
  {
    "code": "TMT",
    "name": "Turkmenistani Manat",
    "symbol": "m",
    "decimals": 2
  },
  {
    "code": "TND",
    "name": "Tunisian Dinar",
    "symbol": "د.ت",
    "decimals": 3
  },
  {
    "code": "TOP",
    "name": "Tongan Paʻanga",
    "symbol": "T$",
    "decimals": 2
  },
  {
    "code": "TRY",
    "name": "Turkish Lira",
    "symbol": "₺",
    "decimals": 2
  },
  {
    "code": "TTD",
    "name": "Trinidad & Tobago Dollar",
    "symbol": "TT$",
    "decimals": 2
  },
  {
    "code": "TZS",
    "name": "Tanzanian Shilling",
    "symbol": "TSh",
    "decimals": 2
  },
  {
    "code": "UAH",
    "name": "Ukrainian Hryvnia",
    "symbol": "₴",
    "decimals": 2
  },
  {
    "code": "UGX",
    "name": "Ugandan Shilling",
    "symbol": "USh",
    "decimals": 0
  },
  {
    "code": "USD",
    "name": "US Dollar",
    "symbol": "$",
    "decimals": 2
  },
  {
    "code": "UYU",
    "name": "Uruguayan Peso",
    "symbol": "$U",
    "decimals": 2
  },
  {
    "code": "UZS",
    "name": "Uzbekistani Som",
    "symbol": "so'm",
    "decimals": 2
  },
  {
    "code": "VES",
    "name": "Venezuelan Bolívar",
    "symbol": "Bs.S",
    "decimals": 2
  },
  {
    "code": "VND",
    "name": "Vietnamese Dong",
    "symbol": "₫",
    "decimals": 0
  },
  {
    "code": "VUV",
    "name": "Vanuatu Vatu",
    "symbol": "VT",
    "decimals": 0
  },
  {
    "code": "WST",
    "name": "Samoan Tala",
    "symbol": "WS$",
    "decimals": 2
  },
  {
    "code": "XAF",
    "name": "Central African CFA Franc",
    "symbol": "FCFA",
    "decimals": 0
  },
  {
    "code": "XCD",
    "name": "East Caribbean Dollar",
    "symbol": "EC$",
    "decimals": 2
  },
  {
    "code": "XOF",
    "name": "West African CFA Franc",
    "symbol": "CFA",
    "decimals": 0
  },
  {
    "code": "YER",
    "name": "Yemeni Rial",
    "symbol": "﷼",
    "decimals": 2
  },
  {
    "code": "ZAR",
    "name": "South African Rand",
    "symbol": "R",
    "decimals": 2
  },
  {
    "code": "ZMW",
    "name": "Zambian Kwacha",
    "symbol": "ZK",
    "decimals": 2
  },
  {
    "code": "ZWG",
    "name": "Zimbabwe Gold",
    "symbol": "ZiG",
    "decimals": 2
  }
];

export function findCountryByAlpha2(code?: string | null): Country195Record | undefined {
  if (!code) return undefined;
  const norm = code.trim().toUpperCase();
  return COUNTRIES_195.find((c) => c.alpha2 === norm || c.alpha3 === norm);
}

export function findCountryByName(name?: string | null): Country195Record | undefined {
  if (!name) return undefined;
  const norm = name.trim().toLowerCase();
  return COUNTRIES_195.find((c) => c.name.toLowerCase() === norm);
}
