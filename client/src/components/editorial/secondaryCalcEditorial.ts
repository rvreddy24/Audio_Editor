export interface SecondaryToolEditorialEntry {
  summary: string;
  overview: string[];
  workedExample: { title: string; body: string };
  steps: string[];
  tips: string[];
  faqs: { q: string; a: string }[];
  guideSlug: string;
  guideTitle: string;
}

export const SECONDARY_CALC_EDITORIAL: Record<string, SecondaryToolEditorialEntry> = {
  'auto-loan': {
    summary:
      'Estimate monthly car loan payments, financed principal, sales tax after trade-in credits, total interest paid, and overall vehicle cost locally in your browser before stepping into a dealership.',
    overview: [
      'Dealer financing quotes frequently spotlight a low monthly installment while obscuring three cost drivers underneath: how sales tax is calculated relative to your trade-in allowance, how much upfront cash down payment reduces the financed balance, and how stretching a loan from 48 or 60 months out to 72 or 84 months inflates lifetime interest. Our Auto Loan Calculator models net financed principal as Total Vehicle Price plus Sales Tax (computed on Price minus Trade-In Value where applicable) minus Trade-In Value and Down Payment, then applies the standard reducing-balance annuity equation M = P × [r(1 + r)^n] / [(1 + r)^n − 1].',
      'Because monthly rate r equals nominal annual APR divided by 12, interest accrues strictly on the declining unpaid balance each month (reducing cleanly to P / n under 0% promotional financing). All figures are illustrative educational estimates that omit dealer documentation fees, title and registration charges, extended warranties, GAP coverage, and state-specific trade-in tax rules—so always compare against a lender’s written Truth in Lending Act (TILA) disclosure.',
    ],
    workedExample: {
      title: 'Worked Example: $32,000 Vehicle with $6,000 Trade-In, $4,000 Down & 7% Tax at 6.5% APR',
      body: 'Start with a $32,000 negotiated vehicle price and a $6,000 trade-in credit. Taxable price equals $32,000 − $6,000 = $26,000, yielding $1,820 in 7.0% sales tax ($33,820 total due). Subtracting the $6,000 trade-in and $4,000 cash down payment leaves $23,820 financed. Over a 60-month term at 6.5% nominal APR (r = 0.0054167/month), the monthly payment comes to $466.07 with $4,143.94 in total finance interest—bringing total vehicle out-of-pocket cost (down payment, trade-in, principal, and interest) to $37,963.94.',
    },
    steps: [
      'Enter the negotiated out-the-door vehicle purchase price before financing adjustments.',
      'Input your cash down payment, estimated dealer trade-in allowance, and local sales tax percentage.',
      'Select a repayment term (36, 48, 60, 72, or 84 months) and enter the offered annual interest rate (%).',
      'Inspect monthly payment, financed principal, sales tax, lifetime interest, and total cost side by side across shorter vs. longer terms.',
    ],
    tips: [
      'Negotiate the vehicle purchase price and trade-in value separately from the monthly payment target so dealer rate markups or term extensions do not mask a higher price.',
      'Verify your state’s tax rule: many jurisdictions subtract trade-in equity before computing sales tax, whereas several states tax the full vehicle price regardless of trade-in.',
      'Outputs are educational estimates only and do not include registration, dealer doc fees, insurance, or credit-tier adjustments; confirm exact figures with your bank or credit union.',
    ],
    faqs: [
      {
        q: 'Why does a 72-month or 84-month auto loan cost so much more overall?',
        a: 'Even when the interest rate stays identical, keeping principal outstanding for two extra years lets monthly interest compound across 24 additional billing cycles, often adding thousands in extra finance charges and increasing negative-equity risk.',
      },
      {
        q: 'How does the calculator handle 0% APR manufacturer financing?',
        a: 'Entering 0% interest safely skips exponential annuity division and divides the financed balance evenly across the selected number of months (P / n).',
      },
      {
        q: 'Are my vehicle price and trade-in numbers sent to any server?',
        a: 'No. Every auto financing calculation runs 100% locally inside your browser tab with zero external tracking.',
      },
    ],
    guideSlug: 'mortgage-amortization-and-compound-interest',
    guideTitle: 'Mortgage Amortization Schedules, Loan EMIs & Auto Financing Math Explained',
  },

  retirement: {
    summary:
      'Project your 401(k), IRA, or pension nest egg growth from your current age to retirement, inspect milestone portfolio trajectories, and estimate annual and monthly safe drawdown income locally in your browser.',
    overview: [
      'Long-horizon retirement planning depends on the interplay between three levers: years remaining until retirement, consistent annual savings contributions, and compounded investment returns. Our Retirement Nest Egg Planner models your starting balance compounding annually over t = Retirement Age − Current Age years while accumulating recurring annual contributions under an annuity-due schedule: FV = P(1 + r)^t + C × [((1 + r)^t − 1) / r] × (1 + r). It also generates a multi-stage trajectory table showing portfolio balance, cumulative out-of-pocket contributions, and compound earnings at intermediate age milestones.',
      'To translate a lump-sum nest egg into usable retirement cash flow, the planner multiplies your projected balance by a configurable annual withdrawal percentage (defaulting to the classic 4% guideline) and divides by 12 to show illustrative monthly drawdown income. Because constant-rate formulas cannot predict market sequence-of-returns risk, tax bracket changes, inflation, Social Security timing, or fund expense ratios, treat every projection as an educational baseline rather than guaranteed financial advice.',
    ],
    workedExample: {
      title: 'Worked Example: Age 30 to 65 with $25,000 Saved, $8,000/Year Added at 7% Return',
      body: 'Suppose a 30-year-old has $25,000 currently invested in a 401(k) or IRA and contributes $8,000 every year for 35 years until age 65 ($305,000 total out-of-pocket capital). At an illustrative 7.0% annual return, the projected nest egg reaches $1,450,222—meaning $1,145,222 (nearly 79% of the final portfolio) stems from compound investment earnings rather than contributions. Applying a 4.0% annual drawdown rate yields $58,009/year, or $4,834.07 per month before taxes.',
    },
    steps: [
      'Enter your current age and planned retirement age to set the compounding horizon in years.',
      'Input existing retirement savings across 401(k), IRA, and brokerage accounts plus your expected annual contribution.',
      'Set an expected annual return percentage and target annual drawdown rate (for example, 3.5% to 4.5%).',
      'Review projected final nest egg, monthly safe income, contribution-versus-earnings split, and the age milestone trajectory table.',
    ],
    tips: [
      'Model an inflation-adjusted "real" return (such as 4.5%–5.5% instead of 8% nominal) so your projected nest egg and monthly drawdown reflect today’s purchasing power.',
      'A 3%–4% withdrawal rate is a common starting benchmark for 30-year retirements, whereas longer early-retirement horizons often warrant a more conservative rate.',
      'All projections are educational mathematical models that exclude taxes, inflation shocks, employer match caps, and market volatility; consult a fiduciary financial planner for personalized advice.',
    ],
    faqs: [
      {
        q: 'Does this planner adjust my projected nest egg automatically for inflation?',
        a: 'It uses a single expected annual return rate. To inspect inflation-adjusted purchasing power directly, subtract expected annual inflation (around 2.5%–3%) from your nominal portfolio return.',
      },
      {
        q: 'Should I include employer 401(k) matching in my Annual Savings Contribution?',
        a: 'Yes—adding both your personal deferrals and vested employer matching dollars into Annual Savings Contribution gives a more complete picture of annual capital additions.',
      },
      {
        q: 'Is my retirement balance or age stored anywhere?',
        a: 'Never. All retirement calculations and milestone tables execute strictly inside browser JavaScript.',
      },
    ],
    guideSlug: 'compound-interest-retirement-math-guide',
    guideTitle: 'Compound Interest, APY vs APR, Inflation-Adjusted Real Returns & 401(k)/SIP Math',
  },

  salary: {
    summary:
      'Convert cleanly between annual gross salary, monthly pay, bi-weekly paychecks, weekly earnings, daily pay, and hourly wage based on your actual working hours per week.',
    overview: [
      'Job offers, freelance contracts, and shift schedules rarely quote compensation in the same time unit. One employer might advertise an annual base salary while another quotes an hourly rate, making apples-to-apples comparisons tricky unless you account for weekly hours worked. Our Salary & Hourly Wage Calculator switches bidirectionally between Annual Salary and Hourly Wage modes using a standard 52-week calendar year (Annual = Hourly × Hours/Week × 52), deriving Monthly (Annual / 12), Bi-Weekly (Annual / 26), Weekly (Annual / 52), and 8-hour Daily pay instantaneously.',
      'Notice the subtle paycheck distinction between 26 bi-weekly pay periods per year (every two weeks, including two "three-paycheck months" annually) and 24 semi-monthly pay periods (twice per month), as well as the difference between gross pre-tax pay and net take-home pay. All outputs represent educational pre-tax gross wage equivalents and exclude federal/state income tax withholding, FICA/Social Security payroll taxes, unpaid leave, overtime multipliers, and health benefit deductions.',
    ],
    workedExample: {
      title: 'Worked Example: Converting a $78,000 Annual Salary at 40 Hours per Week',
      body: 'Enter $78,000 in Annual Salary mode with 40 working hours per week (40 × 52 = 2,080 annual hours). Dividing $78,000 by 2,080 yields an equivalent hourly wage of $37.50/hour. Across standard pay schedules, that equals $300 per 8-hour workday, $1,500 per week, $3,000 per bi-weekly paycheck (26 checks/year), and $6,500 in monthly gross pay—or switch to Hourly mode to test how working 45 hours/week lowers effective hourly pay to $33.33/hour.',
    },
    steps: [
      'Select your Pay Input Mode: Annual Salary ($) or Hourly Wage ($/hr).',
      'Enter the quoted compensation figure in the main amount input field.',
      'Adjust Working Hours per Week (default 40 hours) to match your actual contract schedule.',
      'Review the equivalent hourly rate alongside daily, weekly, bi-weekly, monthly, and annual gross totals.',
    ],
    tips: [
      'When comparing an exempt salaried role against a 40-hour hourly job, enter your realistic expected weekly hours (for instance, 45 or 50 hours) to see your true effective hourly rate.',
      'Remember that hourly jobs often include unpaid holidays or vacation days (48–50 paid weeks instead of 52) unless PTO is explicitly provided.',
      'Results reflect gross pre-tax compensation estimates only; consult a payroll specialist or CPA to model federal, state, and local tax withholdings.',
    ],
    faqs: [
      {
        q: 'Why is Bi-Weekly pay slightly smaller than half of Monthly pay?',
        a: 'Because there are 52 weeks in a year, bi-weekly payroll issues 26 paychecks annually (Annual / 26), whereas monthly pay divides by 12 (Annual / 12)—meaning two months each year contain three bi-weekly paychecks.',
      },
      {
        q: 'Does this calculator deduct income taxes, 401(k) contributions, or overtime?',
        a: 'No. It provides gross base-pay equivalents assuming 52 weeks at your entered hours per week so you can compare baseline offers cleanly before tax and benefit deductions.',
      },
      {
        q: 'Is my compensation information sent over the network?',
        a: 'No. All salary and hourly wage conversions happen 100% locally in your browser.',
      },
    ],
    guideSlug: 'mortgage-amortization-and-compound-interest',
    guideTitle: 'Mortgage Amortization Schedules, Loan EMIs & Financial Math Explained',
  },

  'body-fat': {
    summary:
      'Estimate adult body fat percentage, total fat mass, and lean body mass locally in your browser using the U.S. Navy anthropometric circumference equation with neck, waist, hip, and height measurements.',
    overview: [
      'Scale weight alone cannot distinguish skeletal muscle from adipose tissue, which is why the U.S. Navy developed a practical circumference-based equation to estimate adult body composition using only a flexible tape measure. For adult males, the formula uses height and the difference between waist and neck circumference: %BF = 495 / [1.0324 − 0.19077 × log10(waist − neck) + 0.15456 × log10(height)] − 450 (in centimeters). For adult females, hip circumference is added: %BF = 495 / [1.29579 − 0.35004 × log10(waist + hip − neck) + 0.221 × log10(height)] − 450.',
      'These estimates are intended strictly as adult educational screening figures (generally adults aged 20+) and carry roughly a ±3% to ±4% margin of error compared with clinical DEXA scans or hydrostatic weighing. Circumference equations do not apply to children or adolescents under age 20, pregnant individuals, or clinical diagnosis, and cannot directly measure visceral organ fat—always consult a physician or qualified exercise physiologist when interpreting body composition changes.',
    ],
    workedExample: {
      title: 'Worked Adult Example: 178 cm Male Weighing 78 kg (84 cm Waist, 39 cm Neck)',
      body: 'Take circumference measurements snugly without compressing skin: height 178 cm, weight 78 kg, waist at navel 84 cm, and neck below the larynx 39 cm. Plugging waist − neck = 45 cm into the U.S. Navy equation gives denominator = 1.0324 − 0.19077 × log10(45) + 0.15456 × log10(178) = 1.0648, producing an estimated 14.9% body fat—corresponding to 11.6 kg of total fat mass and 66.4 kg of lean body mass.',
    },
    steps: [
      'Select biological sex (Male uses height, waist, and neck; Female adds hip circumference) and enter adult body weight and height in centimeters.',
      'Measure neck circumference just below the larynx with shoulders relaxed and tape level.',
      'Measure waist horizontally at the navel for men (or narrowest natural waist for women) plus widest hip circumference for women.',
      'Review estimated body fat percentage, fat mass, lean mass, and treat trends over weeks as an educational indicator rather than a clinical measurement.',
    ],
    tips: [
      'Measure at the same time of day—ideally first thing in the morning before meals—because hydration and meal volume easily shift waist circumference by 1–3 cm.',
      'Keep the measuring tape horizontal and snug against the skin without pulling it tight enough to indent soft tissue.',
      'Intended for adult educational reference only; pediatric body composition, pregnancy, or medical weight management require professional clinical assessment.',
    ],
    faqs: [
      {
        q: 'Why must waist circumference exceed neck circumference in the male formula?',
        a: 'The U.S. Navy equation computes a base-10 logarithm of (waist − neck), which is mathematically undefined if the difference is zero or negative.',
      },
      {
        q: 'How accurate is the U.S. Navy method compared with a DEXA scan?',
        a: 'When tape placement is consistent, the Navy equation typically falls within 3%–4% of hydrostatic or DEXA reference values for average adult builds, making it useful for tracking long-term directional trends.',
      },
      {
        q: 'Are my body measurements stored or transmitted?',
        a: 'No. All circumference math executes 100% locally in your browser with zero server storage.',
      },
    ],
    guideSlug: 'bmi-tdee-health-calculators-guide',
    guideTitle: 'Adult BMI, Mifflin-St Jeor BMR & TDEE Energy Math Explained',
  },

  bmr: {
    summary:
      'Estimate adult resting Basal Metabolic Rate (BMR) using both the Mifflin-St Jeor clinical standard and the Harris-Benedict equation, plus activity-adjusted daily calorie benchmarks locally in your browser.',
    overview: [
      'Basal Metabolic Rate (BMR) represents the minimum daily energy (in kilocalories) an adult body expends at complete physical and digestive rest strictly to sustain vital organs—heart contraction, breathing, brain activity, and cellular temperature regulation. Our BMR Calculator computes both the modern Mifflin-St Jeor equation (10 × weight_kg + 6.25 × height_cm − 5 × age + 5 for adult males; −161 for adult females) and the revised Harris-Benedict equation side by side, alongside Sedentary (×1.2) through Heavy Exercise (×1.725) daily maintenance previews.',
      'Clinical nutrition studies generally favor Mifflin-St Jeor over older Harris-Benedict formulas because it predicts resting energy expenditure within roughly ±10% for most modern adult cohorts. Still, both are population-derived adult educational estimates (not validated for children or teens under 20, pregnancy, thyroid disorders, or extreme athletic lean mass). Never drop caloric intake aggressively below BMR without direct physician or registered dietitian oversight.',
    ],
    workedExample: {
      title: 'Worked Adult Example: 32-Year-Old Male, 178 cm Tall, Weighing 76 kg',
      body: 'Under Mifflin-St Jeor: (10 × 76) + (6.25 × 178) − (5 × 32) + 5 = 760 + 1,112.5 − 160 + 5 = 1,717.5 kcal/day (~1,718 kcal/day at complete rest). Under the revised Harris-Benedict formula: 88.362 + (13.397 × 76) + (4.799 × 178) − (5.677 × 32) = 1,779 kcal/day. Multiplying the 1,717.5 kcal Mifflin-St Jeor BMR by a Sedentary factor (1.2) gives ~2,061 kcal/day total maintenance energy.',
    },
    steps: [
      'Select biological sex (to apply the corresponding formula coefficient) and enter adult age in years.',
      'Input adult height in centimeters and current body weight in kilograms.',
      'Compare the primary Mifflin-St Jeor resting BMR readout against the Harris-Benedict reference figure.',
      'Inspect the activity-multiplied calorie tiers below to understand how daily movement scales maintenance energy above resting BMR.',
    ],
    tips: [
      'Do not confuse BMR with your weight-loss calorie target—BMR covers coma-level resting functions alone and excludes walking, digestion, and workouts.',
      'If two adults share the same weight and age, the one carrying greater skeletal muscle mass typically burns slightly more energy at rest than predictive equations show.',
      'Outputs are educational adult estimates; children, adolescents, pregnant individuals, and patients with metabolic conditions should seek clinical evaluation.',
    ],
    faqs: [
      {
        q: 'Why do Mifflin-St Jeor and Harris-Benedict produce slightly different numbers?',
        a: 'Harris-Benedict was calibrated on early-20th-century cohorts (revised in 1984), whereas Mifflin-St Jeor (1990) reflects modern adult body composition averages and is widely preferred by clinical dietitians.',
      },
      {
        q: 'Should I eat below my BMR to lose weight faster?',
        a: 'Eating below resting BMR without medical supervision risks fatigue, micronutrient shortfalls, and lean muscle loss; nutrition plans normally apply a modest deficit against total TDEE instead.',
      },
      {
        q: 'Is any personal health data uploaded to a server?',
        a: 'No. Every metabolic calculation runs locally inside client-side JavaScript.',
      },
    ],
    guideSlug: 'bmi-tdee-health-calculators-guide',
    guideTitle: 'Adult BMI, Mifflin-St Jeor BMR & TDEE Energy Math Explained',
  },

  'ideal-weight': {
    summary:
      'Compare adult Ideal Body Weight (IBW) estimates across four classic medical formulas—Devine, Robinson, Miller, and Hamwi—alongside your healthy WHO adult BMI weight span.',
    overview: [
      'Clinicians originally created "Ideal Body Weight" equations not as cosmetic fitness targets, but to estimate lean body mass for drug dosing and mechanical ventilation settings in adult patients. All four equations share a linear structure starting from a 5-foot (60-inch) baseline height plus an increment per additional inch: Devine (1974: 50 + 2.3 kg/in male; 45.5 + 2.3 kg/in female), Robinson (1983), Miller (1983), and Hamwi (1964). Because our calculator displays all four outputs beside your height’s WHO 18.5–24.9 kg/m² healthy BMI weight span, you immediately see the spread rather than fixating on a single number.',
      'Every formula here applies strictly to adult heights (typically adults aged 20+ taller than 5 feet) as an educational reference. None of the four equations adjust for frame size, skeletal muscle density, age-related bone changes, or body fat distribution—meaning a muscular adult can sit well above Devine IBW while maintaining healthy body composition. Discuss realistic weight targets with a licensed healthcare provider.',
    ],
    workedExample: {
      title: 'Worked Adult Example: 165 cm (5 ft 5 in) Adult Female Across All Four Formulas',
      body: 'Convert height to inches: 165 / 2.54 = 64.96 in, which is 4.96 inches over the 60-inch (5-foot) baseline. Plugging 4.96 into each female equation yields: Devine = 45.5 + (2.3 × 4.96) = 56.9 kg; Robinson = 49.0 + (1.7 × 4.96) = 57.4 kg; Miller = 53.1 + (1.36 × 4.96) = 59.8 kg; and Hamwi = 45.5 + (2.2 × 4.96) = 56.4 kg—all sitting comfortably inside the WHO healthy BMI weight range of 50.4 kg to 67.8 kg for 165 cm.',
    },
    steps: [
      'Select Male or Female to choose the corresponding clinical regression slope and 5-foot baseline intercept.',
      'Enter adult height in centimeters (for example, 165 cm or 178 cm).',
      'Inspect the primary Devine target alongside Robinson, Miller, and Hamwi estimates.',
      'Compare all four single-point estimates against the wider WHO Healthy BMI Weight Range at the bottom of the card.',
    ],
    tips: [
      'Treat the full span between the lowest and highest formula—and the broader WHO BMI range—as a far healthier educational guide than chasing one decimal point.',
      'Devine and Hamwi slopes can underestimate healthy weight for shorter adults under 5 feet (152 cm) and overestimate for very tall builds.',
      'These historical formulas are strictly educational adult estimates and never apply to growing children or replace medical guidance from a doctor.',
    ],
    faqs: [
      {
        q: 'Why do Devine, Robinson, Miller, and Hamwi give different weights for the same height?',
        a: 'Each equation was derived in a different decade (1964–1983) using different clinical reference groups—for instance, Devine aimed at drug clearance dosing while Miller and Robinson adjusted actuarial insurance tables.',
      },
      {
        q: 'Can children or teenagers use Ideal Body Weight formulas?',
        a: 'No. Pediatric growth must be assessed with CDC/WHO age-and-sex BMI percentile curves by a pediatrician, never adult 5-foot linear formulas.',
      },
      {
        q: 'Are my height and weight entries saved anywhere?',
        a: 'No. Everything executes 100% locally inside your browser tab.',
      },
    ],
    guideSlug: 'bmi-tdee-health-calculators-guide',
    guideTitle: 'Adult BMI, Mifflin-St Jeor BMR & TDEE Energy Math Explained',
  },

  pace: {
    summary:
      'Compute exact running or walking pace per kilometer and per mile, average speed in km/h and mph, and projected 5K, 10K, Half Marathon, and Marathon finish times locally in your browser.',
    overview: [
      'Whether you are pacing an easy recovery walk, dialing in 10K race splits, or mapping marathon goal times, translating elapsed clock duration into per-kilometer and per-mile splits removes mental arithmetic mid-training. Our Running & Walking Pace Calculator divides total elapsed seconds by distance in kilometers to report rounded min:sec per km, scales by 1.609344 to report min:sec per mile, calculates average speed in both km/h and mph, and projects finish times across standard 5 km, 10 km, Half Marathon (21.0975 km), and Marathon (42.195 km) race distances.',
      'Keep in mind that linear race finish projections assume even pacing across flat terrain and identical aerobic endurance at longer distances—a helpful educational training benchmark rather than a physiological guarantee. Real-world marathon times slow significantly without progressive mileage buildup, fueling, hydration, heat acclimation, and cardiac readiness. Adults starting vigorous running programs or targeting endurance events should consult a physician if they have cardiovascular risk factors.',
    ],
    workedExample: {
      title: 'Worked Example: Running 10 Kilometers in 50 Minutes (0h 50m 00s)',
      body: 'Click the 10 km preset button (or enter 10) and set Time to 0 hours, 50 minutes, 0 seconds (3,000 total seconds). Dividing 3,000 s by 10 km gives exactly 300 seconds per km, or 5:00/km pace. Multiplying by 1.609344 yields 483 seconds per mile, or 8:03/mile pace, at an average speed of 12.00 km/h (7.46 mph). At that exact constant pace, projected splits read 25m 00s for 5K, 1h 45m 29s for a Half Marathon, and 3h 30m 59s for a full Marathon.',
    },
    steps: [
      'Choose a quick distance preset (5 km, 10 km, Half Marathon 21.1 km, Marathon 42.2 km) or type a custom distance in kilometers.',
      'Enter your target or recorded workout duration in Hours, Minutes, and Seconds.',
      'Inspect your Pace per Kilometer, Pace per Mile, and Average Speed (km/h and mph).',
      'Check the Race Finish Projections grid to compare equivalent finish times across standard distances.',
    ],
    tips: [
      'For marathon planning, aim for an even or slight negative split (running the second half 1–2% faster than the first) rather than banking fast early miles.',
      'Linear projections scale directly by distance (42.195 km is 4.22× a 10K) and do not factor in glycogen depletion, hills, or heat fatigue.',
      'Pace targets are educational fitness estimates; adults with heart, joint, or respiratory conditions should check with a clinician before high-intensity training.',
    ],
    faqs: [
      {
        q: 'How are Pace per Kilometer and Pace per Mile converted?',
        a: 'Because one international mile equals exactly 1.609344 kilometers, seconds per mile equals seconds per kilometer multiplied by 1.609344, rounded to the nearest whole second.',
      },
      {
        q: 'If I can hold a 5:00/km pace for 5K, will I automatically run a 3h 31m marathon?',
        a: 'No—linear finish projections show mathematical pace equivalence only. Running 42.2 km demands sustained aerobic endurance, fueling, and musculoskeletal durability beyond a 5K effort.',
      },
      {
        q: 'Can I use this pace calculator for brisk walking or treadmill sessions?',
        a: 'Yes. Enter any distance and time—the same speed and split math works equally well for walking, jogging, or treadmill km/h benchmarks.',
      },
    ],
    guideSlug: 'bmi-tdee-health-calculators-guide',
    guideTitle: 'Adult Health, Fitness & Energy Math Guide',
  },

  fraction: {
    summary:
      'Add, subtract, multiply, and divide fractions instantaneously in your browser with Euclidean Greatest Common Divisor (GCD) reduction, improper-to-mixed number formatting, and exact decimal equivalents.',
    overview: [
      'Working with fractions in woodworking, recipe scaling, machining tolerances, or algebra homework often introduces arithmetic errors when finding common denominators or reducing large products by hand. Our Fraction Calculator evaluates any operation (+, −, ×, ÷) between two rational inputs a/b and c/d using exact integer arithmetic: cross-multiplying numerators and denominators for addition and subtraction (a·d ± c·b) / (b·d), multiplying straight across for ×, and multiplying by the reciprocal (a·d) / (b·c) for ÷ while guarding strictly against zero denominators.',
      'Once the raw numerator and denominator are computed, the engine normalizes negative signs cleanly into the numerator and applies Euclid’s Greatest Common Divisor (GCD) algorithm to reduce the fraction to lowest terms. Whenever the simplified numerator’s magnitude exceeds its denominator, it displays both the simplified mixed number (whole part plus remainder fraction), the exact divisor used to reduce it, and a four-decimal representation.',
    ],
    workedExample: {
      title: 'Worked Example: Adding 2/3 + 3/4 and Converting to a Mixed Number',
      body: 'Enter 2 over 3 for the first fraction, keep the + operator selected, and enter 3 over 4 for the second fraction. Cross-multiplying over the common denominator 3 × 4 = 12 gives (2 × 4 + 3 × 3) / 12 = (8 + 9) / 12 = 17/12. Because GCD(17, 12) = 1, the fraction is already in lowest terms; converting the improper fraction 17/12 displays the mixed number 1 5/12 alongside its decimal value 1.4167.',
    },
    steps: [
      'Enter the numerator (top) and non-zero denominator (bottom) for your first fraction.',
      'Select the arithmetic operator (+, −, ×, or ÷) from the center selector.',
      'Enter the numerator and denominator for your second fraction.',
      'Read the simplified mixed or proper fraction, decimal representation, and Euclidean GCD divisor immediately.',
    ],
    tips: [
      'To enter a whole number such as 5 inside a fraction operation, simply enter 5 in the numerator and 1 in the denominator.',
      'To handle a mixed number like 2 3/8, convert it first to an improper fraction: (2 × 8 + 3) / 8 = 19/8.',
      'Division by zero (any denominator equal to 0, or a divisor numerator equal to 0 under ÷) is flagged automatically as Undefined.',
    ],
    faqs: [
      {
        q: 'How does the calculator simplify fractions to lowest terms?',
        a: 'It computes the Greatest Common Divisor (GCD) of the raw numerator and denominator via Euclid’s recursive remainder algorithm and divides both terms by that GCD.',
      },
      {
        q: 'Why does 17/12 show as 1 5/12 instead of 17/12?',
        a: 'When the reduced numerator exceeds the denominator, extracting the integer quotient (1) and remainder (5) presents the everyday mixed number used in carpentry, cooking, and measurements.',
      },
      {
        q: 'Does fraction calculation require an internet connection after loading?',
        a: 'No. All rational arithmetic and GCD reduction execute locally in browser JavaScript.',
      },
    ],
    guideSlug: 'math-statistics-percentage-guide',
    guideTitle: 'Percentage Change, Standard Deviation & Math Precision Guide',
  },

  statistics: {
    summary:
      'Compute Sample Standard Deviation (s), Population Standard Deviation (σ), Sample Variance (s²), Arithmetic Mean, Median, Mode, Range, and Sum from comma- or space-separated datasets locally in your browser.',
    overview: [
      'Evaluating real-world lab measurements, student grades, or quality-control readings requires knowing both where the center sits and how widely observations scatter around it. Our Standard Deviation & Statistics Calculator parses any list of comma- or whitespace-separated numbers and computes descriptive summary metrics simultaneously—comparing Sample Standard Deviation s = sqrt[Σ(x − x̄)² / (N − 1)] (with Bessel’s N − 1 correction for samples drawn from a larger group) against Population Standard Deviation σ = sqrt[Σ(x − μ)² / N] when your dataset represents every member of the group.',
      'Alongside spread metrics (s, σ, s², and Min-to-Max Range), the tool calculates Arithmetic Mean, Median (correctly averaging the two middle values on even-sized sorted lists), Mode (reporting ties cleanly or noting when all observations appear once), and total Sum (Σx) so skewed outliers are immediately obvious.',
    ],
    workedExample: {
      title: 'Worked Example: Analyzing the 10-Value Dataset (12, 15, 18, 22, 25, 28, 30, 35, 42, 50)',
      body: 'Paste the 10 numbers into the dataset box. Their sum Σx equals 277, giving an Arithmetic Mean of 27.70 and a Median of 26.50 (the midpoint between the 5th and 6th sorted values, 25 and 28). Deviations around 27.70 yield a Population Standard Deviation (σ) of 11.4110, a Sample Variance (s²) of 144.6778, a Sample Standard Deviation (s) of 12.0282, and a Range of 38.00 (12 to 50).',
    },
    steps: [
      'Paste or type numeric values into the dataset box separated by commas, spaces, or line breaks.',
      'Verify the "Total numbers detected" counter beneath the input matches your expected sample size N.',
      'Inspect Sample Standard Deviation (s) when analyzing a sample, or Population Standard Deviation (σ) for a complete population.',
      'Compare Mean versus Median to spot right- or left-skewed outliers quickly.',
    ],
    tips: [
      'Use Sample Standard Deviation (s, dividing by N − 1) in almost all experimental, survey, and business sampling contexts; use Population (σ, dividing by N) only when you measured 100% of the group.',
      'If Mean sits noticeably higher than Median, one or two large high-end outliers are pulling the average upward.',
      'Non-numeric text tokens are ignored safely so you can paste space- or comma-delimited columns cleanly.',
    ],
    faqs: [
      {
        q: 'Why does Sample Standard Deviation show "Undefined (N < 2)" for a single number?',
        a: 'Because sample variance divides squared deviations by N − 1 (Bessel’s correction); when N = 1, the denominator is 0, making sample spread undefined.',
      },
      {
        q: 'What is the difference between Variance (s²) and Standard Deviation (s)?',
        a: 'Variance averages squared deviations (giving squared units such as cm²), whereas Standard Deviation takes the square root so spread is expressed in the same original units as your data.',
      },
      {
        q: 'Are sensitive spreadsheet or research numbers uploaded anywhere?',
        a: 'Never. All dataset parsing and statistical computations run 100% locally in your browser memory.',
      },
    ],
    guideSlug: 'math-statistics-percentage-guide',
    guideTitle: 'Percentage Change, Standard Deviation & Unit Conversion Precision Guide',
  },

  random: {
    summary:
      'Generate cryptographically uniform integers within any custom lower and upper bounds using the browser Web Crypto API, with rejection sampling, optional uniqueness (no duplicates), and ascending sort.',
    overview: [
      'Standard JavaScript Math.random() uses a non-cryptographic pseudorandom generator whose modulo-scaled outputs can exhibit slight bias or predictability. Our Random Number Generator draws 32-bit unsigned integers from window.crypto.getRandomValues (the browser’s hardware-backed CSPRNG) and applies modulo rejection sampling (discarding raw draws at or above limit = 2³² − (2³² % range)) so every integer inside your [Min, Max] interval has an exact mathematically equal probability of selection.',
      'You can draw up to 100 integers per click, toggle "Generate Unique Numbers (No Duplicates)" for fair raffle draws, classroom cold-calling, or lottery-style sampling without replacement (automatically capped at the available pool size Max − Min + 1), and enable "Sort Results Ascending" for quick verification.',
    ],
    workedExample: {
      title: 'Worked Example: Drawing 6 Unique Raffle Numbers Between 1 and 50',
      body: 'Set Lower Bound (Min) to 1, Upper Bound (Max) to 50, and Quantity to 6. Keep "Generate Unique Numbers" checked so no ticket number can be drawn twice, and enable "Sort Results Ascending" to read winners in order. Click Generate—each draw pulls unbiased Web Crypto entropy and returns six distinct sorted integers such as 4, 11, 19, 27, 38, 46, ready to copy in one click.',
    },
    steps: [
      'Enter your inclusive Lower Bound (Min) and Upper Bound (Max) integers.',
      'Set the Quantity of numbers to generate (1 to 100 per batch).',
      'Toggle Unique Numbers (sampling without replacement) and Sort Results Ascending as needed.',
      'Click Generate Numbers and use the Copy button to copy the comma-separated output.',
    ],
    tips: [
      'When Unique Numbers is checked and your requested quantity exceeds Max − Min + 1, the generator safely caps output at the total pool size instead of looping forever.',
      'Uncheck Unique Numbers when simulating independent dice rolls, coin flips, or random draws with replacement.',
      'Because generation runs via local Web Crypto entropy in your browser, nobody—not even a server—can see or predict your drawn numbers.',
    ],
    faqs: [
      {
        q: 'What makes this generator cryptographically fair compared to Math.random()?',
        a: 'It uses window.crypto.getRandomValues backed by your operating system’s cryptographic entropy pool together with rejection sampling to eliminate modulo bias.',
      },
      {
        q: 'Are the Min and Max bounds inclusive?',
        a: 'Yes. Setting Min = 1 and Max = 6 models a standard six-sided die where both 1 and 6 are equally possible outcomes.',
      },
      {
        q: 'Can I generate negative random numbers?',
        a: 'Yes. Entering a negative Lower Bound such as −20 and Upper Bound 20 samples uniformly across the full integer range from −20 through +20.',
      },
    ],
    guideSlug: 'math-statistics-percentage-guide',
    guideTitle: 'Math Precision, Statistics & Random Sampling Guide',
  },

  age: {
    summary:
      'Compute exact chronological age in years, months, and days between any birth date and target date—plus day of birth, leap-year birthday handling, total weeks/days/hours lived, and a next-birthday countdown.',
    overview: [
      'Chronological age cannot be calculated accurately by simply dividing total days by 365.25 because calendar months alternate between 28, 29, 30, and 31 days. Our Age Calculator parses local calendar dates (preventing UTC timezone off-by-one day shifts), computes exact year, month, and day differences by borrowing days from the actual prior calendar month length whenever needed, and handles February 29 leap-year birthdays cleanly by mapping non-leap-year countdowns to March 1.',
      'Beyond exact years, months, and days, the readout displays your birth weekday, days remaining until your next birthday (along with the weekday it falls on), and cumulative totals in weeks, days, approximate hours, and minutes—useful for school cutoff verification, retirement milestone checks, passport eligibility, and event countdowns.',
    ],
    workedExample: {
      title: 'Worked Example: Chronological Age from May 15, 1998 to December 17, 2026',
      body: 'Set Date of Birth to 1998-05-15 and "Age at the Date of" to 2026-12-17. The calculator reports an exact chronological age of 28 Years, 7 Months, 2 Days, notes that May 15, 1998 fell on a Friday, and computes cumulative totals of 10,443 days (1,491 weeks, 250,632 approximate hours), plus the exact remaining day count to the next May 15 birthday.',
    },
    steps: [
      'Select or type your Date of Birth in the first calendar input.',
      'Leave "Age at the Date of" on today’s date or pick any past or future reference date.',
      'Read your exact Years, Months, and Days age readout at the top of the result card.',
      'Check the Next Birthday Countdown, birth weekday, and total weeks, days, hours, and minutes below.',
    ],
    tips: [
      'To verify an age requirement for a future race, license, or school enrollment cutoff, change "Age at the Date of" to that exact future deadline.',
      'Local date parsing avoids the common midnight UTC bug where US or Asian timezones shift ISO date strings back by one calendar day.',
      'If a target date precedes the birth date, the calculator displays a clear future-birth-date warning instead of negative numbers.',
    ],
    faqs: [
      {
        q: 'How does the Age Calculator handle people born on February 29?',
        a: 'In non-leap years, the next-birthday countdown automatically maps February 29 birthdays to March 1 so the countdown remains accurate.',
      },
      {
        q: 'Why does chronological month-and-day age sometimes differ from dividing total days by 30.4?',
        a: 'True calendar age respects actual month lengths (28–31 days) and leap years, so exact month boundaries match legal birth-date anniversaries.',
      },
      {
        q: 'Is my birth date stored or transmitted anywhere?',
        a: 'No. Every date calculation executes 100% locally inside your browser.',
      },
    ],
    guideSlug: 'math-statistics-percentage-guide',
    guideTitle: 'Math Precision, Calendar Arithmetic & Unit Conversion Guide',
  },

  date: {
    summary:
      'Measure the exact calendar duration in days and weeks between any two dates, or add and subtract days, weeks, months, or years from a base date locally in your browser.',
    overview: [
      'Counting days across uneven 30- and 31-day months, February leap days, and year-end transitions by hand is error-prone when tracking contract notice periods, visa stay limits, shipping timelines, or warranty windows. Our Date Difference & Duration tool splits into two clean workspaces: Section 1 computes the exact absolute day count and decimal week span between any Start Date and End Date, while Section 2 shifts any Base Date forward or backward by an integer count of Days, Weeks, Months, or Years.',
      'Both panels parse YYYY-MM-DD calendar inputs in local midnight time rather than UTC timestamps, eliminating the off-by-one-day timezone shift that plagues many online date tools. Added or subtracted results format with the full weekday name, month, day, and year so you immediately see if a 90-day deadline lands on a weekend.',
    ],
    workedExample: {
      title: 'Worked Example: Measuring Summer Duration & Adding 90 Days to June 1, 2026',
      body: 'In Section 1, set Start Date to 2026-06-01 and End Date to 2026-09-15: the span across June (30 days), July (31), August (31), and 14 days of September totals exactly 106 Days, or 15.1 Weeks. In Section 2, keep Base Date at 2026-06-01, choose Add (+), enter 90, and select Days—immediately returning Sunday, August 30, 2026.',
    },
    steps: [
      'In Section 1, pick a Start Date and End Date to calculate total days and weeks between them.',
      'In Section 2, confirm your Base Date and choose Add (+) or Subtract (−) mode.',
      'Enter the numeric quantity and pick the unit (Days, Weeks, Months, or Years).',
      'Check the formatted Result Date—including exact weekday—to plan around weekends or holidays.',
    ],
    tips: [
      'Remember that Start-to-End date subtraction counts elapsed nights/intervals (June 1 to June 2 = 1 day); add 1 day if your rule counts both the start and end dates inclusively.',
      'When subtracting or adding months to the 31st of a month, JavaScript calendar rollover advances shorter months cleanly—double-check month-end contract wording.',
      'Note that all counts reflect calendar days; exclude weekends and public holidays manually when checking business-day SLAs.',
    ],
    faqs: [
      {
        q: 'Does Date Difference automatically account for leap years like 2024 or 2028?',
        a: 'Yes. Underlying browser Date calendar arithmetic includes February 29 automatically whenever a leap year falls inside your range.',
      },
      {
        q: 'Can I calculate a date in the past by subtracting weeks or years?',
        a: 'Yes. Switch the Operation dropdown in Section 2 to Subtract (−) and enter any number of days, weeks, months, or years.',
      },
      {
        q: 'Are any project deadlines or calendar dates sent to a server?',
        a: 'No. All date arithmetic executes locally inside client-side JavaScript.',
      },
    ],
    guideSlug: 'math-statistics-percentage-guide',
    guideTitle: 'Calendar Arithmetic, Statistics & Math Precision Guide',
  },

  hours: {
    summary:
      'Calculate shift duration from clock-in and clock-out times, deduct unpaid lunch breaks, convert hours-and-minutes into payroll decimal hours, and estimate gross shift pay—with automatic overnight wrap-around.',
    overview: [
      'Converting 24-hour or AM/PM timecard punches into payroll decimal hours trips up employees and managers alike because minutes operate in base-60 while hourly wages multiply in base-100. Entering 7 hours 45 minutes as "7.45" instead of 7.75 decimal hours silently underpays a quarter-hour on every shift. Our Work Hours & Timecard Calculator converts both punches into minutes since midnight, wraps overnight shifts automatically by adding 1,440 minutes (24 hours) whenever clock-out precedes clock-in, subtracts unpaid break minutes, and reports exact Xh Ym alongside two-decimal payroll hours.',
      'Entering an hourly wage rate multiplies those net decimal hours cleanly and rounds to the nearest cent for an instant gross shift paycheck estimate. All figures are educational pre-tax shift estimates excluding overtime premiums (1.5×/2×), statutory meal-break rules, and payroll deductions.',
    ],
    workedExample: {
      title: 'Worked Example: 09:00 AM to 05:30 PM Shift with 30-Minute Unpaid Lunch at $25/hr',
      body: 'Set Start Time to 09:00 and End Time to 17:30 (5:30 PM), giving 8 hours 30 minutes (510 minutes) total on-site. Enter 30 minutes for Unpaid Break / Lunch to subtract the meal period, leaving 480 net worked minutes = 8h 0m, or exactly 8.00 decimal hours. At $25.00/hour, Gross Paycheck displays $200.00—and if you test an overnight shift from 22:00 to 06:30 with a 30-minute break, wrap-around logic computes the exact same 8.00 hours.',
    },
    steps: [
      'Enter your Clock In (Start Time) and Clock Out (End Time) using the time pickers.',
      'Input any unpaid lunch or rest break duration in minutes (enter 0 if all breaks are paid).',
      'Enter your hourly pay rate ($/hr) to compute gross shift earnings.',
      'Read Total Worked Time (hours & minutes), Decimal Hours for timesheet entry, and Gross Paycheck.',
    ],
    tips: [
      'Always copy the "Decimal Hours" value (e.g., 7.75 hours for 7h 45m), not the clock minutes, into payroll spreadsheets.',
      'If an unpaid break exceeds total shift length, a built-in warning alerts you and clamps net worked time safely at zero.',
      'Results show straight-time gross shift estimates; apply local overtime multipliers separately when weekly totals exceed 40 hours or daily thresholds.',
    ],
    faqs: [
      {
        q: 'How does the calculator handle overnight shifts that cross midnight?',
        a: 'Whenever the Clock Out time is earlier than Clock In (such as 22:00 to 06:00), it automatically adds 24 hours (1,440 minutes) so overnight shifts calculate accurately.',
      },
      {
        q: 'Why is 8 hours 15 minutes shown as 8.25 decimal hours?',
        a: '15 minutes is one-quarter of 60 minutes (15 / 60 = 0.25), so multiplying 8.25 by your hourly rate computes exact quarter-hour pay.',
      },
      {
        q: 'Are my shift times or wage rates uploaded anywhere?',
        a: 'No. Every timecard calculation runs 100% locally in your browser.',
      },
    ],
    guideSlug: 'math-statistics-percentage-guide',
    guideTitle: 'Timecard Decimal Hours, Percentages & Math Precision Guide',
  },

  tip: {
    summary:
      'Calculate restaurant gratuity, grand total bill, tip per person, and even split-check totals across any group size using instant 10%–25% presets or custom tip percentages locally in your browser.',
    overview: [
      'Splitting a group dinner check at the table often turns awkward when rounding errors leave one person short or overpaying on gratuity. Our Tip & Bill Splitter takes your check subtotal, lets you tap common preset tip percentages (10%, 15%, 18%, 20%, or 25%) or enter any custom percentage, rounds gratuity cleanly to exact cents via Math.round(bill × pct / 100 × 100) / 100, adds it to the bill for the Grand Total, and divides both total gratuity and total check evenly across your party headcount.',
      'For the most accurate etiquette—especially in regions with 8%–10% restaurant sales tax—enter the pre-tax food and beverage subtotal from your itemized receipt rather than the tax-included total if you prefer calculating gratuity before sales tax, or enter the full check total if splitting the entire receipt evenly.',
    ],
    workedExample: {
      title: 'Worked Example: Splitting an $85.00 Dinner Bill with an 18% Tip Between 2 People',
      body: 'Enter $85.00 as the Bill Amount, click the 18% preset button, and set Split Between to 2 people. The calculator computes Total Gratuity = $85.00 × 0.18 = $15.30 and Grand Total Bill = $85.00 + $15.30 = $100.30. Dividing evenly across 2 diners produces Tip per Person of $7.65 and Total per Person of $50.15.',
    },
    steps: [
      'Enter the restaurant or service Bill Amount ($) from your receipt.',
      'Click a preset tip button (10%, 15%, 18%, 20%, 25%) or type any custom percentage.',
      'Set Split Between (People) to 1 for solo dining or your total party size for group splits.',
      'Check Total per Person, Tip per Person, Total Gratuity, and Grand Total Bill before signing the check.',
    ],
    tips: [
      'Always check the printed receipt for "auto-gratuity" or "large-party service charge" (often 18%–20% for 6+ guests) before adding another tip on top.',
      'When splitting unevenly by a single penny on odd totals (such as $100.00 / 3 = $33.33), each person’s rounded share leaves 1¢ for whoever covers the remainder.',
      'Calculating tip on the pre-tax subtotal rather than after-tax total keeps your percentage consistent across cities with different sales tax rates.',
    ],
    faqs: [
      {
        q: 'Should I enter the pre-tax subtotal or the post-tax total as Bill Amount?',
        a: 'Traditional etiquette calculates gratuity on the pre-tax subtotal, though entering the post-tax total is common when splitting the entire credit-card charge evenly; the calculator works cleanly with whichever base you enter.',
      },
      {
        q: 'Can I enter a fractional tip like 17.5% or 0%?',
        a: 'Yes. Use the Custom tip % field to enter any percentage from 0% to 100%, including decimals.',
      },
      {
        q: 'Does the Tip Calculator work offline on my phone?',
        a: 'Yes. Once the page loads, all bill and split math executes locally in your browser without network requests.',
      },
    ],
    guideSlug: 'math-statistics-percentage-guide',
    guideTitle: 'Percentages, Bill Splitting & Math Precision Guide',
  },
};
