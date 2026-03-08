<template>
  <q-page padding>
    <div class="q-pa-md">
      <div class="q-gutter-y-md" style="max-width: 100%;">
        <q-card flat bordered>

          <q-tabs v-model="tab" dense class="text-grey" active-color="primary" indicator-color="primary" align="justify">
            <q-tab v-for="boat in ['Boat 1', 'Boat 2', 'Boat 3']" :key="boat" :name="boat">
              <div class="row items-center no-wrap">
                <q-icon
                  :name="boats[boat].isCharging ? 'bolt' : getBatteryIcon(boats[boat].battery)"
                  size="20px"
                  class="q-mr-xs"
                  :color="boats[boat].isCharging ? 'yellow-9' : getBatteryColor(boats[boat].battery)"
                />
                <span>{{ boat }}</span>
                <q-circular-progress
                  show-value
                  :value="boats[boat].battery"
                  size="30px"
                  :thickness="0.2"
                  :color="getBatteryColor(boats[boat].battery)"
                  track-color="grey-3"
                  class="q-ml-sm"
                >
                  <span style="font-size: 8px">{{ boats[boat].battery }}%</span>
                </q-circular-progress>
              </div>
            </q-tab>
          </q-tabs>

          <q-separator />

          <q-tab-panels v-model="tab" animated>
            <q-tab-panel v-for="id in ['Boat 1', 'Boat 2', 'Boat 3']" :key="id" :name="id">
              <div class="row q-col-gutter-md">
                <div class="col-12">
                   <q-banner dense inline-actions class="text-white bg-primary rounded-borders">
                    <template v-slot:avatar><q-icon name="explore" color="white" /></template>
                    GPS Location: {{ boats[id].location }}
                  </q-banner>
                </div>

                <div class="col-12">
                  <q-card class="my-card" flat bordered>
                    <q-card-section>
                      <div class="text-subtitle1 text-primary text-weight-bold">Trash Collection (Current Weight: {{ boats[id].weight }} KG)</div>
                      <apexchart type="bar" height="300" :options="chartOptions" :series="[{ name: 'Amount', data: boats[id].amounts }]" />
                    </q-card-section>

                    <q-separator />

                    <q-card-section class="flex flex-center">
                      <div class="text-subtitle1 text-primary text-weight-bold q-mb-md">Waste Distribution</div>
                      <apexchart type="pie" width="380" :options="pieOptions" :series="boats[id].amounts" />
                    </q-card-section>
                  </q-card>
                </div>
              </div>
            </q-tab-panel>
          </q-tab-panels>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script>
import { db } from "src/boot/firebase.js";
import { doc, onSnapshot } from "firebase/firestore";
import VueApexCharts from "vue3-apexcharts";

export default {
  name: 'BoatDashboard',
  components: { apexchart: VueApexCharts },
  data() {
    return {
      tab: 'Boat 1',
      boats: {
        'Boat 1': { amounts: [0,0,0,0,0], weight: 0, location: '...', battery: 0, isCharging: false },
        'Boat 2': { amounts: [0,0,0,0,0], weight: 0, location: '...', battery: 0, isCharging: false },
        'Boat 3': { amounts: [0,0,0,0,0], weight: 0, location: '...', battery: 0, isCharging: false }
      },
      chartOptions: {
        chart: { id: "bar-chart" },
        xaxis: { categories: ["Bags", "Cans", "Paper", "Tubes", "Wood"] }
      },
      pieOptions: {
        labels: ["Bags", "Cans", "Paper", "Tubes", "Wood"]
      }
    };
  },
  methods: {
    getBatteryIcon(val) {
      if (val > 80) return 'battery_full';
      if (val > 50) return 'battery_5_bar';
      if (val > 20) return 'battery_2_bar';
      return 'battery_alert';
    },
    getBatteryColor(val) {
      if (val < 20) return 'red';
      if (val < 50) return 'orange';
      return 'green';
    },
    setupListeners() {
      const boatIds = ['Boat 1', 'Boat 2', 'Boat 3'];

      boatIds.forEach(boatId => {
        // 1. Trash Amount (Screenshot matches: Bags, Cans, paper, tubes, wood)
        onSnapshot(doc(db, boatId, "Trash amount"), (snapshot) => {
          if (snapshot.exists()) {
            const d = snapshot.data();
            console.log(`[${boatId}] Trash:`, d);
            this.boats[boatId].amounts = [d.Bags||0, d.Cans||0, d.Paper||0, d.Tubes||0, d.Wood||0];
          }
        });

        // 2. Trash Weight (Screenshot matches: Weight_KG)
        onSnapshot(doc(db, boatId, "Trash_weight"), (snapshot) => {
          if (snapshot.exists()) {
            const d = snapshot.data();
            console.log(`[${boatId}] Weight:`, d.Weight_KG);
            this.boats[boatId].weight = d.Weight_KG || 0;
          }
        });

        // 3. Location (Screenshot matches: Loc as array)
        onSnapshot(doc(db, boatId, "Boat_loc"), (snapshot) => {
          if (snapshot.exists()) {
            const d = snapshot.data();
            this.boats[boatId].location = d.Loc ? d.Loc.join(', ') : 'No GPS';
          }
        });

        // 4. NEW: Battery (Screenshot matches: percentage, Mode)
        onSnapshot(doc(db, boatId, "Battery"), (snapshot) => {
          if (snapshot.exists()) {
            const d = snapshot.data();
            console.log(`[${boatId}] Battery:`, d);
            this.boats[boatId].battery = d.percentage || 0;
            this.boats[boatId].isCharging = d.Mode === true; // Mode: true means charging
          }
        });
      });
    }
  },
  mounted() {
    this.setupListeners();
  }
}
</script>
