<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class RythmesAvancementSeeder extends Seeder
{
    public function run(): void
    {
        DB::table('rythmes_avancement')->truncate();

        $data = [];

        // ══════════════════════════════════════════════════════════════
        // 1. CADRES INTERMINISTÉRIELS — 1er grade (échelons 1→9→10)
        // Colonnes : [16→20] | [10→16[ | <10
        // ══════════════════════════════════════════════════════════════
        $intermin_1er = [
            // [echelon_de, echelon_a, note_min, note_max, duree_mois]
            [1,  2,  16,    20,    12],
            [1,  2,  10,    15.99, 12],
            [1,  2,  0,     9.99,  12],

            [2,  3,  16,    20,    12],
            [2,  3,  10,    15.99, 18],
            [2,  3,  0,     9.99,  24],

            [3,  4,  16,    20,    24],
            [3,  4,  10,    15.99, 30],
            [3,  4,  0,     9.99,  36],

            [4,  5,  16,    20,    24],
            [4,  5,  10,    15.99, 30],
            [4,  5,  0,     9.99,  42],

            [5,  6,  16,    20,    24],
            [5,  6,  10,    15.99, 30],
            [5,  6,  0,     9.99,  42],

            [6,  7,  16,    20,    36],
            [6,  7,  10,    15.99, 42],
            [6,  7,  0,     9.99,  48],

            [7,  8,  16,    20,    36],
            [7,  8,  10,    15.99, 42],
            [7,  8,  0,     9.99,  48],

            [8,  9,  16,    20,    36],
            [8,  9,  10,    15.99, 48],
            [8,  9,  0,     9.99,  54],

            [9,  10, 16,    20,    48],
            [9,  10, 10,    15.99, 60],
            [9,  10, 0,     9.99,  66],
        ];

        foreach ($intermin_1er as $r) {
            $data[] = [
                'type_cadre' => 'interministeriel',
                'grade'      => '1er_grade',
                'echelon_de' => $r[0],
                'echelon_a'  => $r[1],
                'note_min'   => $r[2],
                'note_max'   => $r[3],
                'duree_mois' => $r[4],
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }

        // ══════════════════════════════════════════════════════════════
        // CADRES INTERMINISTÉRIELS — 2ème grade admin + techniciens 2ème grade
        // Ligne : 10→Excep = 24 pour toutes les notes
        // ══════════════════════════════════════════════════════════════
        foreach ([
            [16, 20,    24],
            [10, 15.99, 24],
            [0,  9.99,  24],
        ] as $r) {
            $data[] = [
                'type_cadre' => 'interministeriel',
                'grade'      => '2eme_grade',
                'echelon_de' => 10,
                'echelon_a'  => 99, // 99 = Exceptionnel
                'note_min'   => $r[0],
                'note_max'   => $r[1],
                'duree_mois' => $r[2],
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }

        // ══════════════════════════════════════════════════════════════
        // CADRES INTERMINISTÉRIELS — Techniciens/Rédacteurs 1er grade
        // Échelons 10→11, 11→12, 12→13 = 36 mois pour toutes les notes
        // ══════════════════════════════════════════════════════════════
        $tech_1er = [
            [10, 11],
            [11, 12],
            [12, 13],
        ];

        foreach ($tech_1er as [$de, $a]) {
            foreach ([
                [16, 20,    36],
                [10, 15.99, 36],
                [0,  9.99,  36],
            ] as $r) {
                $data[] = [
                    'type_cadre' => 'interministeriel',
                    'grade'      => 'grade_technicien',
                    'echelon_de' => $de,
                    'echelon_a'  => $a,
                    'note_min'   => $r[0],
                    'note_max'   => $r[1],
                    'duree_mois' => $r[2],
                    'created_at' => now(),
                    'updated_at' => now(),
                ];
            }
        }

        // ══════════════════════════════════════════════════════════════
        // 2. ARCHITECTES ET INGÉNIEURS — 1er grade (échelons 1→4→5)
        // ══════════════════════════════════════════════════════════════
        $ingenieurs_1er = [
            [1, 2,  16, 20,    12],
            [1, 2,  10, 15.99, 12],
            [1, 2,  0,  9.99,  12],

            [2, 3,  16, 20,    12],
            [2, 3,  10, 15.99, 18],
            [2, 3,  0,  9.99,  24],

            [3, 4,  16, 20,    24],
            [3, 4,  10, 15.99, 30],
            [3, 4,  0,  9.99,  36],

            [4, 5,  16, 20,    24],
            [4, 5,  10, 15.99, 30],
            [4, 5,  0,  9.99,  36],

            // Règle spéciale : 5→1GP = 5 ans (60 mois) minimum dans le 1er grade
            // On code ça comme echelon_a = 98 (passage au grade principal)
            [5, 98, 0,  20,    60],
        ];

        foreach ($ingenieurs_1er as $r) {
            $data[] = [
                'type_cadre' => 'ingenieur',
                'grade'      => '1er_grade',
                'echelon_de' => $r[0],
                'echelon_a'  => $r[1],
                'note_min'   => $r[2],
                'note_max'   => $r[3],
                'duree_mois' => $r[4],
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }

        // ══════════════════════════════════════════════════════════════
        // ARCHITECTES ET INGÉNIEURS — Grade principal (échelons 1→5→6)
        // ══════════════════════════════════════════════════════════════
        $ingenieurs_principal = [
            [1, 2,  16, 20,    24],
            [1, 2,  10, 15.99, 30],
            [1, 2,  0,  9.99,  36],

            [2, 3,  16, 20,    36],
            [2, 3,  10, 15.99, 42],
            [2, 3,  0,  9.99,  48],

            [3, 4,  16, 20,    36],
            [3, 4,  10, 15.99, 48],
            [3, 4,  0,  9.99,  60],

            [4, 5,  16, 20,    36],
            [4, 5,  10, 15.99, 48],
            [4, 5,  0,  9.99,  60],

            [5, 6,  16, 20,    36],
            [5, 6,  10, 15.99, 48],
            [5, 6,  0,  9.99,  60],
        ];

        foreach ($ingenieurs_principal as $r) {
            $data[] = [
                'type_cadre' => 'ingenieur',
                'grade'      => 'grade_principal',
                'echelon_de' => $r[0],
                'echelon_a'  => $r[1],
                'note_min'   => $r[2],
                'note_max'   => $r[3],
                'duree_mois' => $r[4],
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }

        // ══════════════════════════════════════════════════════════════
        // 3. CADRES ADMINISTRATIFS SUPÉRIEURS — Ministère de l'Intérieur
        // Notes : 19-20 | 18.75 | 18.5 | 18.25 | 18 | 17.5 | 17 | 16.5 | 16 | 15.5 | 15 | 0-14.5
        // ══════════════════════════════════════════════════════════════

        // Échelons 1→2 jusqu'à 5→6 : mêmes durées
        $admin_echelons_1_5 = [
            [1, 2],
            [2, 3],
            [3, 4],
            [4, 5],
            [5, 6],
        ];

        $admin_notes_1_5 = [
            // [note_min, note_max, duree_mois]
            [19,    20,    18],
            [18.75, 18.99, 20],
            [18.5,  18.74, 21],
            [18.25, 18.49, 22],
            [18,    18.24, 23],
            [17.5,  17.99, 24],
            [17,    17.49, 25],
            [16.5,  16.99, 26],
            [16,    16.49, 27],
            [15.5,  15.99, 30],
            [15,    15.49, 33],
            [0,     14.99, 36],
        ];

        foreach ($admin_echelons_1_5 as [$de, $a]) {
            foreach ($admin_notes_1_5 as $r) {
                $data[] = [
                    'type_cadre' => 'administratif_interieur',
                    'grade'      => '1er_grade',
                    'echelon_de' => $de,
                    'echelon_a'  => $a,
                    'note_min'   => $r[0],
                    'note_max'   => $r[1],
                    'duree_mois' => $r[2],
                    'created_at' => now(),
                    'updated_at' => now(),
                ];
            }
        }

        // Échelons 7→8, 8→9, 9→10
        $admin_echelons_7_9 = [
            [7, 8,  45, 48], // duree_max_note_inf pour différencier
            [8, 9,  48, 48],
            [9, 10, 48, 48],
        ];

        $admin_notes_7_9 = [
            // [note_min, note_max, duree_7-8, duree_8-9, duree_9-10]
            [19,    20,    24, 24, 24],
            [18.75, 18.99, 26, 26, 26],
            [18.5,  18.74, 27, 27, 27],
            [18.25, 18.49, 28, 28, 28],
            [18,    18.24, 29, 29, 29],
            [17.5,  17.99, 30, 30, 30],
            [17,    17.49, 31, 31, 31],
            [16.5,  16.99, 32, 32, 32],
            [16,    16.49, 33, 33, 33],
            [15.5,  15.99, 36, 36, 36],
            [15,    15.49, 39, 39, 39],
            [0,     14.99, 45, 48, 48], // 7→8=45, 8→9=48, 9→10=48
        ];

        $echelons_sup = [[7, 8], [8, 9], [9, 10]];
        $col_index    = [2, 3, 4]; // index dans le tableau de notes

        foreach ($echelons_sup as $i => [$de, $a]) {
            foreach ($admin_notes_7_9 as $r) {
                $data[] = [
                    'type_cadre' => 'administratif_interieur',
                    'grade'      => '1er_grade',
                    'echelon_de' => $de,
                    'echelon_a'  => $a,
                    'note_min'   => $r[0],
                    'note_max'   => $r[1],
                    'duree_mois' => $r[$col_index[$i]],
                    'created_at' => now(),
                    'updated_at' => now(),
                ];
            }
        }

        // ══════════════════════════════════════════════════════════════
        // Insertion finale
        // ══════════════════════════════════════════════════════════════
        DB::table('rythmes_avancement')->insert($data);

        $this->command->info('✅ Rythmes d\'avancement insérés avec succès !');
    }
}