#!/bin/bash
# full render: split into segments, render 3 at a time, concat, mux audio
cd "$(dirname "$0")/.."
NF=${NF:-58122}; SEG=${SEG:-2000}; CRF=${CRF:-18}
mkdir -p build/segs output
jobs=()
for ((s=0; s<NF; s+=SEG)); do e=$((s+SEG)); ((e>NF)) && e=$NF; printf -v n "%05d" $((s/SEG)); [ -s build/segs/$n.done ] || jobs+=("$s $e build/segs/$n.mp4"); done
printf '%s\n' "${jobs[@]}" | xargs -P 3 -L 1 bash -c 'node tools/render.js $0 $1 $2 '"$CRF"' > $2.log 2>&1 && echo ok > ${2%.mp4}.done'
ls build/segs/*.done | wc -l
