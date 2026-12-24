window.LTX_MODEL = {
  "version": 1,
  "source": "tables",
  "mapping": {
    "R1D1": "II",
    "R1D2": "II",
    "R1D3": "II",
    "R1D4": "II",
    "R1D5": "II",
    "R2D1": "I",
    "R2D2": "I",
    "R2D3": "I",
    "R2D4": "II",
    "R2D5": "II",
    "R3D1": "III",
    "R3D2": "III",
    "R3D3": "III",
    "R3D4": "II",
    "R3D5": "III"
  },
  "R": {
    "fields": [
      {
        "key": "Recip_FuncStatus",
        "title": "Functional status",
        "unit": "0.1–1.0",
        "binary": false,
        "min": 0.1,
        "max": 1.0,
        "low": 0.1,
        "high": 0.9,
        "fill": 0.5
      },
      {
        "key": "Recip_FEV1",
        "title": "FEV₁",
        "unit": "% predicted",
        "binary": false,
        "min": 0.1,
        "max": 150,
        "low": 11.0,
        "high": 96.0,
        "fill": 38.0
      },
      {
        "key": "Recip_O2",
        "title": "Oxygen requirement",
        "unit": "L/min",
        "binary": false,
        "min": 0,
        "max": 30,
        "low": 0.0,
        "high": 26.3,
        "fill": 4.0
      },
      {
        "key": "Recip_BMI",
        "title": "Body mass index",
        "unit": "kg/m²",
        "binary": false,
        "min": 10,
        "max": 60,
        "low": 16.3984,
        "high": 35.2904,
        "fill": 25.8139
      },
      {
        "key": "Recip_FVC",
        "title": "FVC",
        "unit": "% predicted",
        "binary": false,
        "min": 0.1,
        "max": 150,
        "low": 18.0,
        "high": 101.0,
        "fill": 47.0
      },
      {
        "key": "Recip_Creatinine",
        "title": "Creatinine",
        "unit": "mg/dL",
        "binary": false,
        "min": 0.1,
        "max": 20,
        "low": 0.36,
        "high": 1.9,
        "fill": 0.8
      },
      {
        "key": "Recip_PCO2",
        "title": "PaCO₂",
        "unit": "mmHg",
        "binary": false,
        "min": 10,
        "max": 120,
        "low": 26.0,
        "high": 92.0,
        "fill": 45.0
      },
      {
        "key": "Recip_Age",
        "title": "Age",
        "unit": "years",
        "binary": false,
        "min": 18,
        "max": 90,
        "low": 21.0,
        "high": 75.0,
        "fill": 60.0
      },
      {
        "key": "Recip_ECMO",
        "title": "ECMO support",
        "unit": "",
        "binary": true,
        "min": 0,
        "max": 1,
        "low": 0,
        "high": 1,
        "fill": 0.0
      }
    ],
    "classes": [
      {
        "label": "R1",
        "bias": 3.074045,
        "weights": [
          -15.619643,
          0.019847,
          0.491779,
          0.081382,
          -0.021938,
          -1.679782,
          0.039799,
          -0.053264,
          3.203304
        ]
      },
      {
        "label": "R2",
        "bias": 20.134462,
        "weights": [
          6.759379,
          -0.111004,
          -0.250224,
          -0.385523,
          -0.067966,
          -3.69028,
          0.08974,
          -0.071405,
          -1.039642
        ]
      },
      {
        "label": "R3",
        "bias": -23.208507,
        "weights": [
          8.860264,
          0.091157,
          -0.241555,
          0.304141,
          0.089903,
          5.370061,
          -0.129539,
          0.124669,
          -2.163662
        ]
      }
    ]
  },
  "D": {
    "fields": [
      {
        "key": "Donor_Age",
        "title": "Age",
        "unit": "years",
        "binary": false,
        "min": 0,
        "max": 90,
        "low": 13.0,
        "high": 66.0,
        "fill": 35.0
      },
      {
        "key": "Donor_BMI",
        "title": "Body mass index",
        "unit": "kg/m²",
        "binary": false,
        "min": 10,
        "max": 60,
        "low": 17.0956,
        "high": 44.076,
        "fill": 25.6805
      },
      {
        "key": "Donor_PF_Ratio",
        "title": "PaO₂ / FiO₂ ratio",
        "unit": "mmHg",
        "binary": false,
        "min": 50,
        "max": 700,
        "low": 170.42,
        "high": 624.232,
        "fill": 437.0
      },
      {
        "key": "Donor_PCO2",
        "title": "PaCO₂",
        "unit": "mmHg",
        "binary": false,
        "min": 10,
        "max": 120,
        "low": 23.0,
        "high": 56.0,
        "fill": 37.0
      }
    ],
    "classes": [
      {
        "label": "D1",
        "bias": 35.92917,
        "weights": [
          -0.437498,
          -0.81913,
          0.047764,
          -0.471395
        ]
      },
      {
        "label": "D2",
        "bias": -44.298768,
        "weights": [
          -0.088322,
          -0.367565,
          0.013322,
          1.374704
        ]
      },
      {
        "label": "D3",
        "bias": 60.872321,
        "weights": [
          -0.126227,
          -0.29606,
          -0.083461,
          -0.31267
        ]
      },
      {
        "label": "D4",
        "bias": -53.718634,
        "weights": [
          0.133105,
          1.928985,
          -0.005107,
          -0.098244
        ]
      },
      {
        "label": "D5",
        "bias": 1.215912,
        "weights": [
          0.518942,
          -0.44623,
          0.027483,
          -0.492395
        ]
      }
    ]
  }
};
