/**
 * Toolbox Loader Utility
 * Loads and processes toolbox configuration for Blockly
 */

// Toolbox XML content - embedded from toolbox.xml
export const TOOLBOX_XML = `<?xml version="1.0" encoding="UTF-8"?>
<xml xmlns="https://developers.google.com/blockly/xml" style="display: none">
   <!-- Basic Blocks -->
<category name="Basic"  colour="#19b5fe" icon="Circle" >
    <block type="when_start"></block>
    <block type="when_ok_button_pressed"></block>
    <block type="setDigitalPinValue">
                <value name="PIN">
                    <shadow type="math_number">
                        <field name="NUM">1</field>
                    </shadow>
                </value>
    </block>
    <block type="readDigitalPinValue">
                <value name="PIN">
                    <shadow type="math_number">
                        <field name="NUM">1</field>
                    </shadow>
                </value>
    </block>
    <block type="setAnalogPinValue"></block>
    <block type="readAnalogPinValue">
                <value name="PIN">
                    <shadow type="math_number">
                        <field name="NUM">1</field>
                    </shadow>
                </value>
    </block>
    <block type="pinControl">
                <value name="INPUT">
                    <shadow type="math_number">
                        <field name="NUM">0</field>
                    </shadow>
                </value>
    </block>
    <block type="print">
                <value name="WriteValue">
                    <shadow type="string">
                        <field name="STRING">Xplore Blocks</field>
                    </shadow>
                </value>
    </block>
    <block type="variable_convert">
                <value name="VALUE"></value>
    </block>
</category>
    <!-- Xplore Blocks -->
<category name="Xplore"  icon="Square" colour="#162d4a">
        <block type="setLedValue">
                <value name="PIN">
                    <shadow type="math_number">
                        <field name="VALUE">1</field>
                    </shadow>
                </value>
        </block>
        <block type="setRelayValue">
                <field name="VALUE">1</field>
        </block>
        <block type="playBuzzer">
                <value name="FREQUENCY">
                    <shadow type="math_number">
                        <field name="NUM">300</field>
                    </shadow>
                </value>
        </block>
        <block type="buzzerInterval"></block>
        <block type="readPotentiometer"></block>
        <block type="readLightSersor"></block>
        <block type="readButtonPin">
                <value name="PIN">
                    <shadow type="math_number">
                        <field name="NUM">1</field>
                    </shadow>
                </value>
        </block>
        <block type="ReadButtonState">
                <value name="PIN">
                    <shadow type="math_number">
                        <field name="NUM">1</field>
                    </shadow>
                </value>
        </block>
        <block type="readIR"></block>
        <block type="neoPixelColour">
                <value name="ColourValue">
                    <shadow type="colour_picker">
                        <field name="COLOUR">#ff6600</field>
                    </shadow>
                </value>
        </block>
        <block type="neoPixelColourRGB">
                <value name="RED">
                    <shadow type="math_number">
                        <field name="NUM">255</field>
                    </shadow>
                </value>
                <value name="GREEN">
                    <shadow type="math_number">
                        <field name="NUM">255</field>
                    </shadow>
                </value>
                <value name="BLUE">
                    <shadow type="math_number">
                        <field name="NUM">255</field>
                    </shadow>
                </value>
        </block>
        <block type="neoPixelColourRGBwithLedNumber">
                <value name="RED">
                    <shadow type="math_number">
                        <field name="NUM">255</field>
                    </shadow>
                </value>
                <value name="GREEN">
                    <shadow type="math_number">
                        <field name="NUM">255</field>
                    </shadow>
                </value>
                <value name="BLUE">
                    <shadow type="math_number">
                        <field name="NUM">255</field>
                    </shadow>
                </value>
                <value name="NUMBER">
                    <shadow type="math_number">
                        <field name="NUM">5</field>
                    </shadow>
                </value>
        </block>
        <block type="neoPixelClear"></block>
        <block type="readTemperature"></block>
        <block type="readHumidity"></block>
        <block type="readDistance"></block>
        <block type="onIRReceiving"></block>
        <block type="isButtonPressed"></block>
        <block type="trackingState"></block>
        <block type="trackingSensorPin"></block>
        <block type="trackingSensorValue"></block>
        <block type="axisAcceleration"></block>
</category>
<!-- Motion -->
<category name="Motion" icon="Motion"  colour="#701F9B" >
    <block type="DirectionSpeed">
                <value name="SPEED">
                    <shadow type="math_number">
                        <field name="NUM">50</field>
                    </shadow>
                </value>
    </block>
    <block type="ALLDirectionSpeed">
                <value name="SPEED">
                    <shadow type="math_number">
                        <field name="NUM">50</field>
                    </shadow>
                </value>
    </block>
    <block type="stopMotors"></block>
    <block type="servoMotor">
                <value name="ANGLE">
                    <shadow type="math_number">
                        <field name="NUM">180</field>
                    </shadow>
                </value>
    </block>
    <block type="dcMotor">
                <value name="SPEED">
                    <shadow type="math_number">
                        <field name="NUM">100</field>
                    </shadow>
                </value>
    </block>
</category>
  <!--  Logic Blocks -->
  <category name="Logic"   icon="ArrowLeftRight"  colour="#0d9133">
     <block type="custom_if"></block>
        <block type="logic_operation"></block>
        <block type="logic_compare">
            <field name="OP">EQ</field>
            <value name="A"></value>
            <value name="B"></value>
        </block>
        <block type="logic_negate"></block>
        <block type="logic_boolean">
            <field name="BOOL">TRUE</field>
        </block>
        <block type="logic_null"></block>
  </category>
  <!-- Loops Blocks  -->
  <category name="Loops"  icon="Repeat" colour="#F15F25">
           <block type="control_repeat">
                <value name="TIMES">
                    <shadow type="math_number">
                        <field name="NUM">10</field>
                    </shadow>
                </value>
        </block>
        <block type="for_loop">
                <value name="VAR">
                    <block type="variables_get">
                        <field name="VAR" >i</field>
                    </block>
                </value>
                <value name="TIMES">
                    <shadow type="math_number">
                        <field name="NUM">10</field>
                    </shadow>
                </value>
        </block>
        <block type="for_loop2">
                <value name="VAR">
                    <block type="variables_get">
                        <field name="VAR" >i</field>
                    </block>
                </value>
                <value name="TIMES">
                    <shadow type="math_number">
                        <field name="NUM">10</field>
                    </shadow>
                </value>
        </block>
        <block type="range1" id="range1">
                <value name="START">
                    <shadow type="math_number">
                        <field name="NUM">0</field>
                    </shadow>
                </value>
                <value name="STOP">
                    <shadow type="math_number">
                        <field name="NUM">10</field>
                    </shadow>
                </value>
        </block>
        <block type="range2" id="range2">
                <value name="START">
                    <shadow type="math_number">
                        <field name="NUM">0</field>
                    </shadow>
                </value>
                <value name="STOP">
                    <shadow type="math_number">
                        <field name="NUM">10</field>
                    </shadow>
                </value>
                <value name="STEP">
                    <shadow type="math_number">
                        <field name="NUM">1</field>
                    </shadow>
                </value>
        </block>
        <block type="control_forever"></block>
        <block type="control_wait">
                <value name="DURATION">
                    <shadow type="math_number">
                        <field name="NUM">1</field>
                    </shadow>
                </value>
        </block>
        <block type="timer"></block>
        <block type="resettimer"></block>
        <block type="while_times">
                <value name="TIMES">
                    <shadow type="math_number">
                        <field name="NUM">10</field>
                    </shadow>
                </value>
        </block>
        <block type="while_loop"></block>
        <block type="break"></block>
  </category>
  <!-- Math -->
  <category name="Math" icon="Calculator"  colour="#699614">
    <block type="math_number"></block>
    <block type="math_arithmetic">
        <value name="A">
            <shadow type="math_number">
                <field name="NUM">0</field>
            </shadow>
        </value>
        <value name="B">
            <shadow type="math_number">
                <field name="NUM">0</field>
            </shadow>
        </value>
    </block>
    <block type="math_single">
                <field name="OP">ROOT</field>
                <value name="NUM">
                    <shadow type="math_number">
                        <field name="NUM">9</field>
                    </shadow>
                </value>
        </block>
    <block type="math_trig">
        <field name="OP">SIN</field>
        <value name="NUM">
            <shadow type="math_number">
                <field name="NUM">45</field>
            </shadow>
        </value>
    </block>
    <block type="math_constant">
        <field name="CONSTANT">PI</field>
    </block>
    <block type="math_number_property">
        <field name="PROPERTY">EVEN</field>
        <value name="NUMBER_TO_CHECK">
            <shadow type="math_number">
                <field name="NUM">10.5</field>
            </shadow>
        </value>
    </block>
    <block type="math_round">
        <field name="OP">ROUND</field>
        <value name="NUM">
            <shadow type="math_number">
                <field name="NUM">1.5</field>
            </shadow>
        </value>
    </block>
    <block type="math_on_list">
                <mutation op="SUM"></mutation>
                <field name="OP">SUM</field>          
            </block>
    <block type="math_modulo">
        <value name="DIVIDEND">
            <shadow type="math_number">
                <field name="NUM">10</field>
            </shadow>
        </value>
        <value name="DIVISOR">
            <shadow type="math_number">
                <field name="NUM">2</field>
            </shadow>
        </value>
    </block>
    <block type="math_rescale">
        <value name="INPUT">
            <shadow type="math_number">
                <field name="NUM">10</field>
            </shadow>
        </value>
        <value name="INMIN">
            <shadow type="math_number">
                <field name="NUM">0</field>
            </shadow>
        </value>
        <value name="INMAX">
            <shadow type="math_number">
                <field name="NUM">100</field>
            </shadow>
        </value>
        <value name="OUTMIN">
            <shadow type="math_number">
                <field name="NUM">0</field>
            </shadow>
        </value>
        <value name="OUTMAX">
            <shadow type="math_number">
                <field name="NUM">100</field>
            </shadow>
        </value>
    </block>
    <block type="math_random_int">
        <value name="FROM">
            <shadow type="math_number">
                <field name="NUM">0</field>
            </shadow>
        </value>
        <value name="TO">
            <shadow type="math_number">
                <field name="NUM">100</field>
            </shadow>
        </value>
    </block>
    <block type="math_random_float"></block>
  </category>
<!-- List -->
  <category name="Lists"  icon="List"   colour="#c7164b">
   <block type="string">
    <field name="STRING">"Hello Xpore"</field>
    </block>
    <block type="ASCIItoInput">
        <value name="VALUE">
            <shadow type="math_number">
                <field name="NUM">65</field>
            </shadow>
        </value>
    </block>
    <block type="inputToASCII">
        <value name="VALUE">
            <shadow type="string">
                <field name="STRING">"Hello Xpore"</field>
            </shadow>
        </value>
    </block>    
    <block type="lists_create_empty"></block>
    <block type="list_combined">
        <value name="STR1">
            <shadow type="string">
                <field name="STRING">"Hello "</field>
            </shadow>
        </value>
        <value name="STR2">
            <shadow type="string">  
                <field name="STRING">" Xpore"</field>
            </shadow>
        </value>
    </block>
    <block type="lists_repeat">
        <value name="NUM">
            <shadow type="math_number"> 
                <field name="NUM">5</field>
            </shadow>
        </value>
    </block>
    <block type="split">
        <value name="VALUE1">
            <shadow type="string">
                <field name="STRING">"Hello, Xpore"</field>
            </shadow>
        </value>
        <value name="VALUE2">
            <shadow type="string">  
                <field name="STRING">","</field>
            </shadow>
        </value>
    </block>
    <block type="lists_length"></block>
    <block type="lists_isEmpty"></block>
    <block type="lists_reverse"></block>
    <block type="get_list_item">
        <value name="INDEX">
            <shadow type="math_number">
                <field name="NUM">0</field>
            </shadow>
        </value>  
    </block>
    <block type="list_add_element">
        <value name="ITEM">
            <shadow type="string">
                <field name="STRING">"Hello Xpore"</field>
            </shadow>        
        </value>
    </block>
    <block type="list_insert_at_index">
        <value name="ITEM">
            <shadow type="string">
                <field name="STRING">"Hello Xpore"</field>
            </shadow>
        </value>
        <value name="INDEX">
            <shadow type="math_number">
                <field name="NUM">0</field>
            </shadow>
        </value>
    </block>
    <block type="list_delete_at_index"></block>
    <block type="list_sort"></block>
  </category>
<!-- Variables -->
  <category name="Variables"  icon="Variable"  colour="#0f3299">
    <block type="variables_set"></block>
    <block type="variables_get"></block>
  </category>
<!-- Functions -->
  <category name="Functions"  icon="Function"  colour="#b81d1d">
    <block type="procedures_def"></block>
    <block type="procedures_defreturn">
        <value name="NAME">
            <shadow type="string">
                <field name="STRING">"do something"</field>
            </shadow>
        </value>
    </block>
    <block type="if_return"></block>
    <block type="do_something"></block>
  </category>
<!-- Display -->
  <category name="Display"  icon="Display"  colour="#4c29c2">
           <block type="writeTextScreen">
                <value name="XPos">
                    <shadow type="math_number">
                        <field name="NUM">0</field>
                    </shadow>
                </value>
                <value name="YPos">
                    <shadow type="math_number">
                        <field name="NUM">0</field>
                    </shadow>
                </value>
                <value name="WriteValue">
                    <shadow type="string">
                        <field name="STRING">"Xplore Bricks"</field>
                    </shadow>
                </value>
        </block>
        <block type="showScreen"></block>
        <block type="clearScreen"></block>
  </category>
  <!-- Wi-Fi -->
  <category name="Wi-Fi"  icon="Wifi"  colour="#ab3c0c">
   <block type="html_input">
                <value name="HTML">
                    <shadow type="string">
                        <field name="STRING">" "</field>
                    </shadow>
                </value>
        </block>
        <block type="ip_address"></block>
        <block type="show_ip">
                <value name="IP_Address">
                    <block type="ip_address">
                    </block>
                </value>
        </block>
        <block type="connect_wifi">
                <value name="SSID">
                    <shadow type="string">
                        <field name="STRING">"my_ssid"</field>
                    </shadow>
                </value>
                <value name="Password">
                    <shadow type="string">
                        <field name="STRING">"my_password"</field>
                    </shadow>
                </value>
        </block>
        <block type="open_socket">
                <value name="IP_Address">
                    <shadow type="string">
                        <field name="STRING">"0.0.0.0"</field>
                    </shadow>
                </value>
                <value name="Port">
                    <shadow type="math_number">
                        <field name="NUM">80</field>
                    </shadow>
                </value>
        </block>
        <block type="wait_for_connection">
                <value name="Time">
                    <shadow type="math_number">
                        <field name="NUM">80</field>
                    </shadow>
                </value>
        </block>
        <block type="accept_connection"></block>
        <block type="request"></block>
        <block type="request_find">
                <value name="Find">
                    <shadow type="string">
                        <field name="STRING">" "</field>
                    </shadow>
                </value>
        </block>
  </category>
  <!-- Bluetooth -->
  <category name="Bluetooth"  icon="Bluetooth"  colour="#ab1b1b">
    <block type="BT"></block>
    <block type="BTIsConnected"></block>
  </category>
  <!-- RFID -->
  <category name="RFID"  icon="RFID"  colour="#0a0a0a">
    <block type="RFIDActivated"></block>
    <block type="RFIDCode"></block>
  </category>
</xml>`;

/**
 * Get toolbox XML as string
 */
export function getToolboxXML(): string {
  return TOOLBOX_XML;
}

/**
 * Convert toolbox XML to Blockly toolbox format
 * This is used when initializing Blockly in the WebView
 */
export function getToolboxForBlockly(): string {
  return TOOLBOX_XML;
}

