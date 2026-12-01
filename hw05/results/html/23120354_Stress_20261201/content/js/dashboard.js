/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 100.0, "KoPercent": 0.0};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [1.0, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 1500, "04 Product detail A"], "isController": false}, {"data": [1.0, 500, 1500, "03 Search"], "isController": false}, {"data": [1.0, 500, 1500, "07 Add to cart B"], "isController": false}, {"data": [1.0, 500, 1500, "09 Apply coupon"], "isController": false}, {"data": [1.0, 500, 1500, "02 Login wrong password (5%)"], "isController": false}, {"data": [1.0, 500, 1500, "10 Checkout"], "isController": false}, {"data": [1.0, 500, 1500, "11 Coupon usage"], "isController": false}, {"data": [1.0, 500, 1500, "08 Read cart"], "isController": false}, {"data": [1.0, 500, 1500, "01 Login"], "isController": false}, {"data": [1.0, 500, 1500, "06 Add to cart A"], "isController": false}, {"data": [1.0, 500, 1500, "05 Product detail B"], "isController": false}, {"data": [1.0, 500, 1500, "12 My orders"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 166342, 0, 0.0, 10.031934207836839, 0, 337, 13.0, 112.0, 149.0, 209.0, 372.31132856739976, 149.93075438287016, 107.17442621275589], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["04 Product detail A", 15920, 0, 0.0, 10.861306532663308, 0, 225, 2.0, 28.0, 57.0, 149.0, 36.000506539790514, 16.279184868084826, 5.800862870181088], "isController": false}, {"data": ["03 Search", 16146, 0, 0.0, 10.501858045336292, 0, 236, 2.0, 27.0, 54.0, 148.0, 36.422205228501625, 16.931967236285278, 6.347527378406546], "isController": false}, {"data": ["07 Add to cart B", 15271, 0, 0.0, 4.505664331085077, 0, 107, 1.0, 10.800000000001091, 21.0, 61.0, 35.08397086865624, 10.0729369486181, 14.244961281216257], "isController": false}, {"data": ["09 Apply coupon", 14894, 0, 0.0, 16.427151873237516, 0, 337, 3.0, 41.0, 84.0, 236.0, 34.52008186177597, 13.096592209514693, 8.422428590404882], "isController": false}, {"data": ["02 Login wrong password (5%)", 808, 0, 0.0, 11.075495049504951, 1, 186, 3.0, 28.0, 52.549999999999955, 150.7299999999999, 1.9759172853635394, 0.6098416973569661, 0.4631056137570796], "isController": false}, {"data": ["10 Checkout", 14705, 0, 0.0, 12.662019721183285, 2, 228, 4.0, 29.0, 57.0, 147.0, 34.36542564752127, 10.579609280242392, 14.612627249059946], "isController": false}, {"data": ["11 Coupon usage", 11614, 0, 0.0, 12.754864818322696, 2, 234, 4.0, 30.0, 57.0, 153.0, 27.31381965447336, 7.868727341864884, 9.753971641098667], "isController": false}, {"data": ["08 Read cart", 15074, 0, 0.0, 4.379992039272924, 0, 110, 1.0, 11.0, 21.0, 60.0, 34.86422288678726, 13.846892053812422, 10.919831379390697], "isController": false}, {"data": ["01 Login", 16363, 0, 0.0, 12.18376825765446, 0, 241, 3.0, 30.0, 58.0, 155.0, 36.77285240743862, 23.67291965138491, 8.654548271672565], "isController": false}, {"data": ["06 Add to cart A", 15490, 0, 0.0, 4.52569399612654, 0, 110, 1.0, 11.0, 22.0, 62.0, 35.43227837098442, 10.172939297919354, 14.444268806814023], "isController": false}, {"data": ["05 Product detail B", 15702, 0, 0.0, 10.652209909565673, 0, 225, 2.0, 28.0, 55.849999999998545, 144.0, 35.833852515695284, 16.067760305056723, 5.774009438564181], "isController": false}, {"data": ["12 My orders", 14355, 0, 0.0, 11.616509926854782, 0, 229, 3.0, 30.0, 58.0, 146.4400000000005, 33.864997676278456, 14.426849511310744, 11.001611068139301], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": []}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 166342, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
