<template>
  <q-page padding>
    <div class="q-pa-md">
      <div class="q-gutter-y-md" style="max-width: 100%;">
        <q-card flat bordered>

          <q-tabs v-model="tab" dense class="text-grey" active-color="primary" indicator-color="primary" align="justify">
            <q-tab v-for="boat in ['Boat 1', 'Boat 2', 'Boat 3']" :key="boat" :name="boat">
              <div class="row items-center no-wrap">
                <q-icon :name="getBatteryIcon(boats[boat].weight)" size="20px" class="q-mr-xs" :color="getBatteryColor(boats[boat].weight)" />
                <span>{{ boat }}</span>
                <q-circular-progress
                  show-value
                  :value="boats[boat].weight"
                  size="30px"
                  :thickness="0.2"
                  :color="getBatteryColor(boats[boat].weight)"
                  track-color="grey-3"
                  class="q-ml-sm"
                >
                  <span style="font-size: 8px">{{ boats[boat].weight }}%</span>
                </q-circular-progress>
              </div>
            </q-tab>
          </q-tabs>

          <q-separator />

          <q-tab-panels v-model="tab" animated>
            <q-tab-panel v-for="id in ['Boat 1', 'Boat 2', 'Boat 3']" :key="id" :name="id">
              <div class="row q-col-gutter-md">
                <div class="col-12">
                  <q-card class="my-card" flat bordered>
                    <q-card-section class="bg-primary text-white">
                      <div class="text-h6">Live Status: {{ id }}</div>
                      <div class="text-subtitle2">Location: {{ boats[id].location }}</div>
                    </q-card-section>

                    <q-card-section>
                      <div class="text-subtitle1 text-primary text-weight-bold">Trash Distribution</div>
                      <apexchart type="bar" height="300" :options="chartOptions" :series="[{ name: 'Amount', data: boats[id].amounts }]" />
                    </q-card-section>

                    <q-card-section>
                      <div class="text-subtitle1 text-primary text-weight-bold">Weight History (KG)</div>
                      <apexchart type="line" height="300" :options="sharpLineOptions" :series="[{ name: 'Weight', data: [boats[id].weight] }]" />
                    </q-card-section>

                    <q-card-section class="flex flex-center">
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
import { db } from "src/boot/firebase.js"; // Ensure this path is correct
import { doc, onSnapshot } from "firebase/firestore"; //
import VueApexCharts from "vue3-apexcharts";

export default {
  name: 'BoatDashboard',
  components: {
    apexchart: VueApexCharts,
  },
  data() {
    return {
      tab: 'Boat 1',
      boats: {
        'Boat 1': { amounts: [0, 0, 0, 0, 0], weight: 0, location: 'Fetching...' },
        'Boat 2': { amounts: [0, 0, 0, 0, 0], weight: 0, location: 'Fetching...' },
        'Boat 3': { amounts: [0, 0, 0, 0, 0], weight: 0, location: 'Fetching...' }
      },
      chartOptions: {
        chart: { id: "bar-chart" },
        xaxis: { categories: ["Bags", "Cans", "Paper", "Tubes", "Wood"] }
      },
      sharpLineOptions: {
        chart: { id: "line-chart" },
        stroke: { curve: 'straight' },
        xaxis: { categories: ["Current Weight"] }
      },
      pieOptions: {
        labels: ["Bags", "Cans", "Paper", "Tubes", "Wood"]
      }
    };
  },
  methods: {
    getBatteryIcon(val) {
      return val > 50 ? 'battery_full' : 'battery_alert';
    },
    getBatteryColor(val) {
      return val < 20 ? 'red' : 'primary';
    },
    setupListeners() {
      console.log("Firebase listeners initializing...");
      const boatIds = ['Boat 1', 'Boat 2', 'Boat 3'];

      boatIds.forEach(boatId => {
        // 1. Trash Amount Listener
        onSnapshot(doc(db, boatId, "Trash amount"), (snapshot) => {
          if (snapshot.exists()) {
            const d = snapshot.data();
            console.log(`[${boatId}] Trash amount data received:`, d);
            // Matching your screenshot field names exactly
            this.boats[boatId].amounts = [
              d.Bags || 0,
              d.Cans || 0,
              d.paper || 0,
              d.tubes || 0,
              d.wood || 0
            ];
          } else {
            console.warn(`[${boatId}] Trash amount document not found!`);
          }
        }, (err) => console.error(`[${boatId}] Error in Trash amount:`, err));

        // 2. Trash Weight Listener
        onSnapshot(doc(db, boatId, "Trash_weight"), (snapshot) => {
          if (snapshot.exists()) {
            const d = snapshot.data();
            console.log(`[${boatId}] Weight received:`, d.Weight_KG);
            this.boats[boatId].weight = d.Weight_KG || 0;
          }
        });

        // 3. Location Listener
        onSnapshot(doc(db, boatId, "Boat_loc"), (snapshot) => {
          if (snapshot.exists()) {
            const d = snapshot.data();
            console.log(`[${boatId}] Location received:`, d.Loc);
            this.boats[boatId].location = d.Loc ? d.Loc.join(', ') : 'No Fix';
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
